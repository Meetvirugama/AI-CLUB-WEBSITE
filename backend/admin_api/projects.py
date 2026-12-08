"""
admin_api/projects.py
---------------------
Club projects, for the admin console.

  GET    /api/admin/projects            list: ?q= &author_id= &has_demo=true|false
                                        &sort=created|title|author &order= &page= &page_size=
  GET    /api/admin/projects/summary    counts for the header strip, and the most used tags
  POST   /api/admin/projects            create
  PATCH  /api/admin/projects/{id}       update the fields sent (PUT is accepted too)
  DELETE /api/admin/projects/{id}       delete

Tags and contributors are lists here. For older clients, tags may also be sent as a JSON string
and contributors as comma-separated text.
"""

import json
from collections import Counter
from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from db import get_db
from events.admin import require_admin
from members.models import ClubMember
from projects.models import ClubProject

from .common import ListParams, Page, json_list, page_of, paginate

router = APIRouter(prefix="/api/admin/projects", tags=["Admin · Projects"], dependencies=[Depends(require_admin)])

SORTS = {
    "created": ClubProject.created_at,
    "title": func.lower(ClubProject.title),
    "author": func.lower(ClubProject.author),
}


class AuthorRef(BaseModel):
    id: int
    name: str
    role: str
    photo: Optional[str] = None


class AdminProject(BaseModel):
    id: int
    title: str
    author: Optional[str] = None
    author_id: Optional[int] = None
    author_member: Optional[AuthorRef] = None
    description: Optional[str] = None
    tags: List[str] = []
    github_link: Optional[str] = None
    demo_link: Optional[str] = None
    contributors: List[str] = []
    created_at: datetime


def _split(v) -> List[str]:
    if v is None:
        return []
    items = json_list(v) if isinstance(v, str) else [str(x) for x in v]
    out: List[str] = []
    for i in (x.strip() for x in items):
        if i and i.lower() not in (o.lower() for o in out):
            out.append(i[:80])
    return out[:30]


class ProjectFields(BaseModel):
    author: Optional[str] = Field(None, max_length=255)
    author_id: Optional[int] = None
    description: Optional[str] = Field(None, max_length=6000)
    tags: Optional[List[str] | str] = None
    github_link: Optional[str] = Field(None, max_length=255)
    demo_link: Optional[str] = Field(None, max_length=500)
    contributors: Optional[List[str] | str] = None

    @field_validator("author", "description", "github_link", "demo_link")
    @classmethod
    def _text(cls, v):
        return (v or "").strip() or None

    @field_validator("tags", "contributors")
    @classmethod
    def _lists(cls, v):
        return None if v is None else _split(v)


class ProjectCreate(ProjectFields):
    title: str = Field(..., min_length=1, max_length=255)

    @field_validator("title")
    @classmethod
    def _title(cls, v):
        v = " ".join(v.split())
        if not v:
            raise ValueError("Title is required.")
        return v


class ProjectPatch(ProjectFields):
    title: Optional[str] = Field(None, min_length=1, max_length=255)

    @field_validator("title")
    @classmethod
    def _title(cls, v):
        if v is None:
            return v
        v = " ".join(v.split())
        if not v:
            raise ValueError("Title can't be blank.")
        return v


class ProjectsSummary(BaseModel):
    total: int
    with_demo: int
    with_github: int
    linked_to_member: int
    top_tags: List[dict]


async def _decorate(db: AsyncSession, projects: List[ClubProject]) -> List[AdminProject]:
    ids = {p.author_id for p in projects if p.author_id}
    members = {}
    if ids:
        members = {m.id: m for m in (await db.execute(select(ClubMember).where(ClubMember.id.in_(ids)))).scalars()}
    out = []
    for p in projects:
        m = members.get(p.author_id)
        out.append(AdminProject(
            id=p.id, title=p.title or "", author=p.author, author_id=p.author_id,
            author_member=AuthorRef(id=m.id, name=m.name or "", role=m.role or "Member", photo=m.photo) if m else None,
            description=p.description, tags=json_list(p.tags), github_link=p.github_link, demo_link=p.demo_link,
            contributors=[c.strip() for c in (p.contributors or "").split(",") if c.strip()],
            created_at=p.created_at,
        ))
    return out


async def _apply(db: AsyncSession, project: ClubProject, data: dict) -> None:
    if data.get("author_id") is not None:
        member = await db.get(ClubMember, data["author_id"])
        if member is None:
            raise HTTPException(status_code=422, detail="The linked member doesn't exist.")
        if not data.get("author") and not project.author:
            data["author"] = member.name
    for key, value in data.items():
        if key == "tags":
            value = json.dumps(value) if value else None
        elif key == "contributors":
            value = ", ".join(value) if value else None
        setattr(project, key, value)


async def _get(db: AsyncSession, project_id: int) -> ClubProject:
    p = await db.get(ClubProject, project_id)
    if p is None:
        raise HTTPException(status_code=404, detail="Project not found.")
    return p


@router.get("", response_model=Page[AdminProject])
async def list_projects(
    params: ListParams = Depends(),
    author_id: Optional[int] = None,
    has_demo: Optional[bool] = None,
    db: AsyncSession = Depends(get_db),
):
    stmt = select(ClubProject)
    if author_id is not None:
        stmt = stmt.where(ClubProject.author_id == author_id)
    if has_demo is True:
        stmt = stmt.where(ClubProject.demo_link.is_not(None), ClubProject.demo_link != "")
    elif has_demo is False:
        stmt = stmt.where(or_(ClubProject.demo_link.is_(None), ClubProject.demo_link == ""))
    if like := params.like():
        stmt = stmt.where(or_(*(c.ilike(like, escape="\\") for c in (
            ClubProject.title, ClubProject.author, ClubProject.description, ClubProject.tags, ClubProject.contributors,
        ))))
    col = SORTS.get(params.sort or "created", ClubProject.created_at)
    desc = params.order == "desc" if params.sort else True  # newest first unless a sort is chosen
    stmt = stmt.order_by(col.desc() if desc else col.asc(), ClubProject.id.desc())
    rows, total = await paginate(db, stmt, params)
    return page_of(await _decorate(db, list(rows)), total, params)


@router.get("/summary", response_model=ProjectsSummary)
async def projects_summary(db: AsyncSession = Depends(get_db)):
    projects = (await db.execute(select(ClubProject))).scalars().all()
    tags = Counter(t for p in projects for t in json_list(p.tags))
    return ProjectsSummary(
        total=len(projects),
        with_demo=sum(bool(p.demo_link) for p in projects),
        with_github=sum(bool(p.github_link) for p in projects),
        linked_to_member=sum(bool(p.author_id) for p in projects),
        top_tags=[{"tag": t, "count": n} for t, n in tags.most_common(8)],
    )


@router.post("", response_model=AdminProject, status_code=status.HTTP_201_CREATED)
async def create_project(body: ProjectCreate, db: AsyncSession = Depends(get_db)):
    project = ClubProject()
    await _apply(db, project, body.model_dump(exclude_none=True))
    db.add(project)
    await db.commit()
    await db.refresh(project)
    return (await _decorate(db, [project]))[0]


@router.patch("/{project_id}", response_model=AdminProject)
@router.put("/{project_id}", response_model=AdminProject, include_in_schema=False)
async def update_project(project_id: int, body: ProjectPatch, db: AsyncSession = Depends(get_db)):
    project = await _get(db, project_id)
    await _apply(db, project, body.model_dump(exclude_unset=True))
    await db.commit()
    await db.refresh(project)
    return (await _decorate(db, [project]))[0]


@router.delete("/{project_id}")
async def delete_project(project_id: int, db: AsyncSession = Depends(get_db)):
    project = await _get(db, project_id)
    await db.delete(project)
    await db.commit()
    return {"deleted": project_id}
