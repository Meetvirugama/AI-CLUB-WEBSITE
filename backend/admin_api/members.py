"""
admin_api/members.py
--------------------
Club members, for the admin console.

  GET    /api/admin/members           list: ?q= &group=core|member|alumni &missing=photo|bio|email
                                      &sort=order|name|role|year|created &order= &page= &page_size=
  GET    /api/admin/members/summary   counts for the header strip
  POST   /api/admin/members           create
  PATCH  /api/admin/members/{id}      update the fields sent
  DELETE /api/admin/members/{id}      delete (their projects stay, unlinked)

Unlike the public /api/members, these include the private student email and whether the
member has signed in to the site.
"""

import json
from datetime import datetime
from typing import List, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from auth.models import User
from db import get_db
from events.admin import require_admin
from members.models import ClubMember
from members.routes import normalize_student_email
from projects.models import ClubProject

from .common import ListParams, Page, json_list, page_of, paginate

router = APIRouter(prefix="/api/admin/members", tags=["Admin · Members"], dependencies=[Depends(require_admin)])

ROLES = [
    "Convenor", "Deputy Convenor", "Core Member", "Extended Core Member", "Member",
    "Ex Convenor", "Ex Deputy Convenor", "Ex Core Member", "Alumni",
]
GROUPS = {
    "core": ["Convenor", "Deputy Convenor", "Core Member", "Extended Core Member"],
    "member": ["Member"],
    "alumni": ["Ex Convenor", "Ex Deputy Convenor", "Ex Core Member", "Alumni"],
}
YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Alumni"]
SORTS = {
    "order": ClubMember.order_no,
    "name": func.lower(ClubMember.name),
    "role": ClubMember.role,
    "year": ClubMember.year,
    "created": ClubMember.created_at,
}


# ─── Schemas ──────────────────────────────────────────────────────────────────

class AdminMember(BaseModel):
    id: int
    name: str
    role: str
    photo: Optional[str] = None
    description: Optional[str] = None
    github: Optional[str] = None
    linkedin: Optional[str] = None
    portfolio: Optional[str] = None
    year: Optional[str] = None
    joined_year: Optional[str] = None
    skills: List[str] = []
    interests: List[str] = []
    achievements: Optional[str] = None
    exploring: Optional[str] = None
    order_no: int
    created_at: datetime
    student_email: Optional[str] = None
    has_account: bool = False   # signed in to the site with their student email or a linked account
    project_count: int = 0


def _clean(v: Optional[str]) -> Optional[str]:
    v = (v or "").strip()
    return v or None


def _clean_list(v) -> List[str]:
    """A list, a JSON array string or comma-separated text → a list without blanks or repeats."""
    items = json_list(v) if isinstance(v, str) else [str(x).strip() for x in (v or [])]
    out: List[str] = []
    for i in items:
        if i and i.lower() not in (o.lower() for o in out):
            out.append(i[:60])
    return out[:30]


class MemberFields(BaseModel):
    role: Optional[str] = None
    photo: Optional[str] = Field(None, max_length=500)
    description: Optional[str] = Field(None, max_length=4000)
    github: Optional[str] = Field(None, max_length=255)
    linkedin: Optional[str] = Field(None, max_length=255)
    portfolio: Optional[str] = Field(None, max_length=500)
    year: Optional[str] = None
    joined_year: Optional[str] = Field(None, max_length=10)
    skills: Optional[List[str] | str] = None
    interests: Optional[List[str] | str] = None
    achievements: Optional[str] = Field(None, max_length=4000)
    exploring: Optional[str] = Field(None, max_length=2000)
    order_no: Optional[int] = Field(None, ge=0, le=10000)
    student_email: Optional[str] = None

    @field_validator("role")
    @classmethod
    def _role(cls, v):
        if v is not None and v not in ROLES:
            raise ValueError(f"Role must be one of: {', '.join(ROLES)}")
        return v

    @field_validator("year")
    @classmethod
    def _year(cls, v):
        v = _clean(v)
        if v is not None and v not in YEARS:
            raise ValueError(f"Year must be one of: {', '.join(YEARS)}")
        return v

    @field_validator("photo", "description", "github", "linkedin", "portfolio", "joined_year", "achievements", "exploring")
    @classmethod
    def _text(cls, v):
        return _clean(v)

    @field_validator("skills", "interests")
    @classmethod
    def _lists(cls, v):
        return None if v is None else _clean_list(v)

    @field_validator("student_email")
    @classmethod
    def _email(cls, v):
        return normalize_student_email(v)


class MemberCreate(MemberFields):
    name: str = Field(..., min_length=1, max_length=255)
    role: str = "Member"

    @field_validator("name")
    @classmethod
    def _name(cls, v):
        v = " ".join(v.split())
        if not v:
            raise ValueError("Name is required.")
        return v


class MemberPatch(MemberFields):
    name: Optional[str] = Field(None, min_length=1, max_length=255)

    @field_validator("name")
    @classmethod
    def _name(cls, v):
        if v is None:
            return v
        v = " ".join(v.split())
        if not v:
            raise ValueError("Name can't be blank.")
        return v


class MembersSummary(BaseModel):
    total: int
    core: int
    member: int
    alumni: int
    with_student_email: int
    with_account: int
    missing_photo: int
    missing_bio: int


# ─── Helpers ──────────────────────────────────────────────────────────────────

def _apply(member: ClubMember, data: dict) -> None:
    for key, value in data.items():
        if key in ("skills", "interests"):
            value = json.dumps(value) if value else None
        setattr(member, key, value)


async def _decorate(db: AsyncSession, members: List[ClubMember]) -> List[AdminMember]:
    emails = [m.student_email for m in members if m.student_email]
    signed_in = set()
    if emails:
        signed_in = {e.lower() for e in (await db.execute(select(User.email).where(func.lower(User.email).in_(emails)))).scalars()}
    projects = (await db.execute(select(ClubProject.author_id, ClubProject.contributors))).all()

    out = []
    for m in members:
        name = (m.name or "").strip().lower()
        count = sum(
            1 for author_id, contributors in projects
            if author_id == m.id or (name and name in [c.strip().lower() for c in (contributors or "").split(",")])
        )
        out.append(AdminMember(
            id=m.id, name=m.name or "", role=m.role or "Member", photo=m.photo, description=m.description,
            github=m.github, linkedin=m.linkedin, portfolio=m.portfolio, year=m.year, joined_year=m.joined_year,
            skills=json_list(m.skills), interests=json_list(m.interests), achievements=m.achievements,
            exploring=m.exploring, order_no=m.order_no or 0, created_at=m.created_at,
            student_email=m.student_email,
            has_account=bool(m.user_id) or (m.student_email or "").lower() in signed_in,
            project_count=count,
        ))
    return out


async def _get(db: AsyncSession, member_id: int) -> ClubMember:
    m = await db.get(ClubMember, member_id)
    if m is None:
        raise HTTPException(status_code=404, detail="Member not found.")
    return m


# ─── Routes ───────────────────────────────────────────────────────────────────

@router.get("", response_model=Page[AdminMember])
async def list_members(
    params: ListParams = Depends(),
    group: Optional[Literal["core", "member", "alumni"]] = None,
    missing: Optional[Literal["photo", "bio", "email"]] = None,
    db: AsyncSession = Depends(get_db),
):
    stmt = select(ClubMember)
    if group:
        stmt = stmt.where(ClubMember.role.in_(GROUPS[group]))
    if missing == "photo":
        stmt = stmt.where(or_(ClubMember.photo.is_(None), ClubMember.photo == ""))
    elif missing == "bio":
        stmt = stmt.where(or_(ClubMember.description.is_(None), ClubMember.description == ""))
    elif missing == "email":
        stmt = stmt.where(or_(ClubMember.student_email.is_(None), ClubMember.student_email == ""))
    if like := params.like():
        stmt = stmt.where(or_(
            ClubMember.name.ilike(like, escape="\\"), ClubMember.role.ilike(like, escape="\\"),
            ClubMember.student_email.ilike(like, escape="\\"), ClubMember.skills.ilike(like, escape="\\"),
        ))
    col = SORTS.get(params.sort or "order", ClubMember.order_no)
    stmt = stmt.order_by(col.desc() if params.order == "desc" else col.asc(), ClubMember.id.asc())
    rows, total = await paginate(db, stmt, params)
    return page_of(await _decorate(db, list(rows)), total, params)


@router.get("/summary", response_model=MembersSummary)
async def members_summary(db: AsyncSession = Depends(get_db)):
    members = (await db.execute(select(ClubMember))).scalars().all()
    emails = {e.lower() for e in (await db.execute(select(User.email))).scalars() if e}
    return MembersSummary(
        total=len(members),
        core=sum(m.role in GROUPS["core"] for m in members),
        member=sum(m.role in GROUPS["member"] for m in members),
        alumni=sum(m.role in GROUPS["alumni"] for m in members),
        with_student_email=sum(bool(m.student_email) for m in members),
        with_account=sum(bool(m.user_id) or (m.student_email or "").lower() in emails for m in members),
        missing_photo=sum(not m.photo for m in members),
        missing_bio=sum(not m.description for m in members),
    )


@router.post("", response_model=AdminMember, status_code=status.HTTP_201_CREATED)
async def create_member(body: MemberCreate, db: AsyncSession = Depends(get_db)):
    member = ClubMember(order_no=body.order_no if body.order_no is not None else 99)
    _apply(member, body.model_dump(exclude={"order_no"}, exclude_none=True))
    db.add(member)
    await db.commit()
    await db.refresh(member)
    return (await _decorate(db, [member]))[0]


@router.patch("/{member_id}", response_model=AdminMember)
async def update_member(member_id: int, body: MemberPatch, db: AsyncSession = Depends(get_db)):
    member = await _get(db, member_id)
    data = body.model_dump(exclude_unset=True)
    if data.get("role", "") is None or data.get("order_no", 0) is None:
        raise HTTPException(status_code=422, detail="Role and order can't be cleared.")
    old_name = member.name
    _apply(member, data)
    if "name" in data and data["name"] != old_name:
        # Keep the projects they wrote showing the new name.
        await db.execute(update(ClubProject).where(ClubProject.author_id == member.id).values(author=data["name"]))
    await db.commit()
    await db.refresh(member)
    return (await _decorate(db, [member]))[0]


@router.delete("/{member_id}")
async def delete_member(member_id: int, db: AsyncSession = Depends(get_db)):
    member = await _get(db, member_id)
    await db.execute(update(ClubProject).where(ClubProject.author_id == member.id).values(author_id=None))
    await db.delete(member)
    await db.commit()
    return {"deleted": member_id}
