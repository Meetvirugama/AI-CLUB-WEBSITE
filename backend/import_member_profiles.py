"""
import_member_profiles.py
-------------------------
Loads the "AI Club DAU — Student Profile Responses" Google Form export into club_members and
club_projects.

    python import_member_profiles.py "<path to responses.csv>"           # preview, writes nothing
    python import_member_profiles.py "<path to responses.csv>" --apply   # write to the database
    ... --student-emails-only     # only fill each member's private student email, nothing else

Run migrate_member_profiles.py first. Matching is by name, then by GitHub handle; a member who
is not in the table yet is added. The student ID is kept privately as the member's DAU email
(<id>@dau.ac.in), so admins can find their sign-in account for roadmap progress; it is never
shown on the site. Phone numbers, personal emails and resume links are never read.
"""

import asyncio
import csv
import json
import re
import sys

from sqlalchemy import delete, select

from db import async_session
from members.models import ClubMember
from projects.models import ClubProject

ROLES = {"convener": "Convenor", "deputy convener": "Deputy Convenor"}

# Corrections agreed with the club after reading the form (keyed by the name as typed, lower case).
NAME_FIXES = {"patel bhavya alpeshkumar": "Bhavya Patel"}
ROLE_FIXES = {"akshat makwana": "Member"}  # joined in 2026; the form said Core Member
# Photos whose form link isn't an image (an album, a page, an expiring LinkedIn link): downloaded
# into frontend/public and served by the site.
PHOTO_FILES = {
    "dhairya shah": "/dhairya-shah.jpg",
    "het gaurav shah": "/het-shah.jpg",
    "akshat makwana": "/akshat-makwana.jpg",
    "meet virugama": "/meet-virugama.jpg",
    "bhagyashree khemwani": "/bhagyashree-khemwani.jpg",
}

# Profiles that are not in the form export. Meet Virugama gave these details in person.
EXTRA_PROFILES = [
    {
        "Full Name": "Meet Virugama",
        "College Year": "3rd Year",
        "Current AI Club Role": "Extended Core Member",
        "Technical Skills": "DSA, Deep Learning, Web Development, Machine Learning, Generative AI, Agentic AI",
        "projects": [
            {
                "name": "CareerPath-Pro",
                "demo": "https://career-path-pro-flame.vercel.app",
                "github": "https://github.com/Meetvirugama/CareerPath-Pro",
                "description": "Full-stack machine learning app that predicts a student's placement probability and "
                               "expected salary from academic and skill features. XGBoost models behind a FastAPI "
                               "backend, with a React frontend.",
            },
            {
                "name": "AI-Powered Software Development Platform",
                "demo": "https://ai-powered-software-development-pla-ivory.vercel.app",
                "github": "https://github.com/Meetvirugama/AI-Powered-Software-Development-Platform",
                "description": "Repository-aware developer assistant (IT314 project): indexes GitHub repos with AST "
                               "parsing and hybrid vector + full-text search, answers questions with file and line "
                               "citations, reviews code, generates tests and runs approved agentic coding tasks "
                               "that end in a draft PR.",
            },
            {
                "name": "AgriN — Regenerative Agricultural Intelligence",
                "demo": "https://agri-n-regenerative-agricultural-in.vercel.app",
                "github": "https://github.com/Meetvirugama/AgriN-Regenerative-Agricultural-Intelligence",
                "description": "Three-service precision farming platform: React dashboards and maps, a Node.js API "
                               "gateway, and a FastAPI AI service for crop vision (Gemini), satellite analysis and "
                               "predictive models.",
            },
            {
                "name": "VidyutVaani — Renewable Generation Forecasting",
                "demo": "https://ai-powered-renewable-generation-for.vercel.app",
                "github": "https://github.com/Meetvirugama/AI-Powered-Renewable-Generation-Forecasting-Platform",
                "description": "Probabilistic solar and wind generation forecasts for Indian plants, turned into the "
                               "day-ahead schedule with the lowest expected CERC deviation penalty.",
            },
        ],
    },
]

# Club projects that several members list: they stay one project, with each member as a contributor.
SHARED_PROJECTS = {
    "aura": {"title": "AURA AI Campus Assistant", "github": "https://github.com/Aura-DAU/aura"},
}
EXTRA_SHARED = {"aura": ["Meet Virugama"]}

# A form project that is already on the site under another title: (member, form title) -> site title.
PROJECT_ALIASES = {("vedant shah", "nafo ai"): "nafo rl environment"}


def clean(val):
    v = (val or "").strip()
    return None if v.lower() in {"", "n/a", "na", "none", "no", "-", "0"} else v


def url(val):
    v = clean(val)
    if not v:
        return None
    v = v.split()[0]
    if not re.match(r"https?://", v):
        v = "https://" + v
    return v


def linkedin(val):
    v = url(val)
    return v.split("?")[0].rstrip("/") + "/" if v else None


def github_handle(val):
    m = re.search(r"github\.com/([\w.-]+)", val or "", re.I)
    return m.group(1).lower() if m else None


def photo(val):
    """A direct image URL, or None for album and profile pages that aren't an image."""
    v = clean(val)
    if not v:
        return None
    m = re.search(r"(?:id=|/d/)([\w-]{25,})", v)
    if "drive.google.com" in v and m:
        return f"https://lh3.googleusercontent.com/d/{m.group(1)}"
    if re.search(r"\.(jpe?g|png|webp)(\?|$)", v, re.I) or "res.cloudinary.com" in v:
        return v
    return None  # photos.app.goo.gl albums, kommodo pages, LinkedIn profiles, expiring LinkedIn CDN links


def items(val):
    """A comma-separated answer as a list, without long free-text fragments."""
    out = []
    for part in (val or "").split(","):
        p = part.strip()
        if p and len(p) <= 30 and p.lower() not in (o.lower() for o in out):
            out.append(p)
    return out


def display_name(val):
    n = re.sub(r"\s+", " ", (val or "").strip())
    return n.title() if n.isupper() else n


def student_email(row):
    """<student id>@dau.ac.in from the form's student ID, else the form email if it is a DAU one."""
    sid = re.sub(r"\s+", "", row.get("Student ID / Enrollment Number") or "")
    if re.fullmatch(r"\d{6,12}", sid):
        return f"{sid}@dau.ac.in"
    email = (row.get("Email Address") or "").strip().lower()
    return email if email.endswith("@dau.ac.in") else None


def form_projects(row):
    out = list(row.get("projects", []))
    for i in range(1, 6):
        name = clean(row.get(f"Project {i} — Name"))
        if not name:
            continue
        gh = url(row.get(f"Project {i} — GitHub Repository Link"))
        demo = url(row.get(f"Project {i} — Demo / Live Link"))
        out.append({
            "name": name,
            "github": gh,
            "demo": None if demo == gh else demo,
            "description": clean(row.get(f"Project {i} — Description")),
        })
    return out


def profile(row):
    role = clean(row.get("Current AI Club Role")) or "Member"
    typed = re.sub(r"\s+", " ", row["Full Name"].strip()).lower()
    return {
        "name": NAME_FIXES.get(typed) or display_name(row["Full Name"]),
        "role": ROLE_FIXES.get(typed) or ROLES.get(role.lower(), role),
        "photo": PHOTO_FILES.get(typed) or photo(row.get("Profile Picture Link")),
        "github": url(row.get("GitHub Profile Link")),
        "linkedin": linkedin(row.get("LinkedIn Profile Link")),
        "portfolio": url(row.get("Personal Portfolio / Website")) or url(row.get("Portfolio Website")),
        "year": clean(row.get("College Year")),
        "joined_year": clean(row.get("AI Club Joining Year")),
        "skills": items(row.get("Technical Skills")),
        "interests": items(row.get("Interested Domains")),
        "achievements": clean(row.get("Achievements & Contributions")),
        "exploring": clean(row.get("Areas You Want to Explore")),
        "description": clean(row.get("Anything Else You Want to Showcase?")),
        "student_email": student_email(row),
        "projects": form_projects(row),
    }


async def run(csv_path: str, apply: bool, emails_only: bool = False):
    with open(csv_path, encoding="utf-8") as f:
        rows = [r for r in csv.DictReader(f) if clean(r.get("Full Name"))]
    profiles = [profile(r) for r in rows] + [profile(r) for r in EXTRA_PROFILES]

    async with async_session() as s:
        members = list((await s.execute(select(ClubMember))).scalars())
        projects = list((await s.execute(select(ClubProject))).scalars())
        shared_contributors: dict[str, list[str]] = {k: list(v) for k, v in EXTRA_SHARED.items()}

        for p in profiles:
            key = p["name"].lower()
            handle = github_handle(p["github"])
            same = [m for m in members if (m.name or "").strip().lower() == key]
            same += [m for m in members if handle and github_handle(m.github) == handle and m not in same]

            if emails_only:
                if same and p["student_email"]:
                    print(f"= {same[0].name}: student email {'unchanged' if same[0].student_email == p['student_email'] else 'set'}")
                    same[0].student_email = p["student_email"]
                elif not same:
                    print(f"! {p['name']}: not a club member on the site")
                else:
                    print(f"! {p['name']}: no student ID in the form")
                continue

            if not same:
                m = ClubMember(name=p["name"], role=p["role"], order_no=0)
                s.add(m)
                members.append(m)
                print(f"+ new member: {p['name']} ({p['role']})")
            else:
                m = same[0]
                for dup in same[1:]:  # the same person entered twice: keep the first, fold the rest in
                    print(f"- duplicate of {m.name}: removing #{dup.id} {dup.name!r} ({dup.role}, order {dup.order_no})")
                    m.order_no = m.order_no or dup.order_no
                    for proj in projects:
                        if proj.author_id == dup.id:
                            proj.author_id, proj.author = m.id, m.name
                    await s.execute(delete(ClubMember).where(ClubMember.id == dup.id))
                    members.remove(dup)
                if m.role != p["role"]:
                    print(f"~ {m.name}: role {m.role} -> {p['role']}")
                print(f"= update: {m.name}")

            m.role = p["role"]
            for field in ("student_email", "github", "linkedin", "portfolio", "year", "joined_year", "achievements", "exploring", "description"):
                if p[field]:
                    setattr(m, field, p[field])
            if p["photo"]:
                m.photo = p["photo"]
            elif not m.photo:
                print(f"  ! {m.name}: no usable photo link")
            if p["skills"]:
                m.skills = json.dumps(p["skills"])
            if p["interests"]:
                m.interests = json.dumps(p["interests"])
            await s.flush()

            for fp in p["projects"]:
                title_key = fp["name"].strip().lower()
                if title_key in SHARED_PROJECTS:
                    shared_contributors.setdefault(title_key, []).append(m.name)
                    continue
                title_key = PROJECT_ALIASES.get((key, title_key), title_key)
                proj = next((x for x in projects if x.author_id == m.id and (x.title or "").strip().lower() == title_key), None)
                if proj is None:
                    proj = ClubProject(title=fp["name"].strip(), author=m.name, author_id=m.id)
                    s.add(proj)
                    projects.append(proj)
                    print(f"  + project: {fp['name']}")
                else:
                    print(f"  = project: {proj.title}")
                proj.author = m.name
                proj.github_link = fp["github"] or proj.github_link
                proj.demo_link = fp["demo"] or proj.demo_link
                proj.description = fp["description"] or proj.description

        for key, names in ({} if emails_only else shared_contributors).items():
            spec = SHARED_PROJECTS[key]
            proj = next((x for x in projects if (x.title or "").lower() == spec["title"].lower()), None)
            if proj is None:
                print(f"  ! shared project {spec['title']} not found")
                continue
            current = [c.strip() for c in (proj.contributors or "").split(",") if c.strip()]
            proj.contributors = ", ".join(dict.fromkeys(current + names))
            proj.github_link = proj.github_link or spec["github"]
            print(f"  = {proj.title}: contributors {proj.contributors}")

        if apply:
            await s.commit()
            print("Written to the database.")
        else:
            await s.rollback()
            print("Preview only: nothing written. Add --apply to write.")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    asyncio.run(run(sys.argv[1], "--apply" in sys.argv[2:], "--student-emails-only" in sys.argv[2:]))
