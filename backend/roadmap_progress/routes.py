"""
roadmap_progress/routes.py
--------------------------
  GET  /api/roadmap/progress          the signed-in user's ticked task keys
  PUT  /api/roadmap/progress          replace them (the tracker sends its whole state)
  GET  /api/admin/roadmap-progress    every signed-in user's progress, with their club role (admin)
  PUT  /api/admin/roadmap-progress/link   link a sign-in account to a club member, or unlink (admin)

DAU Google accounts are named by student ID, so a member is found by the account an admin linked
to them, then by their student email (from the profile form), and failing that by name.
"""

import json
import re
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from auth.middleware import get_current_user
from auth.models import User
from db import get_db
from events.admin import require_admin
from members.models import ClubMember

from .models import UserRoadmapProgress

router = APIRouter(tags=["Roadmap progress"])

MAX_KEYS = 5000
KEY_RE = re.compile(r"^[\w.-]{1,40}__[\w.-]{1,40}$")


class ProgressBody(BaseModel):
    done: List[str] = Field(default_factory=list, max_length=MAX_KEYS)

    @field_validator("done")
    @classmethod
    def valid_keys(cls, v: List[str]) -> List[str]:
        return sorted({k for k in v if KEY_RE.match(k)})


class LinkBody(BaseModel):
    user_id: int
    member_id: Optional[int] = None  # None unlinks the account


class ProgressOut(BaseModel):
    done: List[str]
    updated_at: Optional[datetime] = None


class AdminProgressRow(BaseModel):
    user_id: int
    name: str
    email: str
    picture: Optional[str] = None
    last_login: Optional[datetime] = None
    member_id: Optional[int] = None
    member_linked: bool = False  # True when an admin linked the account
    member_match: Optional[str] = None  # how the member was found: "linked", "email" or "name"
    member_name: Optional[str] = None
    member_role: Optional[str] = None
    member_photo: Optional[str] = None
    done: List[str]
    updated_at: Optional[datetime] = None


def _load(raw: Optional[str]) -> List[str]:
    try:
        v = json.loads(raw or "[]")
        return [k for k in v if isinstance(k, str)]
    except ValueError:
        return []


def _name_keys(name: Optional[str]) -> set:
    """Ways to match a Google account name to a club member: as typed, and with the words sorted
    (so "Makwana Akshat" matches "Akshat Makwana")."""
    words = re.sub(r"[^a-z ]", " ", (name or "").lower()).split()
    if not words:
        return set()
    return {" ".join(words), " ".join(sorted(words))}


@router.get("/api/roadmap/progress", response_model=ProgressOut)
async def my_progress(user=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    row = await db.get(UserRoadmapProgress, user.id)
    return ProgressOut(done=_load(row.done) if row else [], updated_at=row.updated_at if row else None)


@router.put("/api/roadmap/progress", response_model=ProgressOut)
async def save_progress(body: ProgressBody, user=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    row = await db.get(UserRoadmapProgress, user.id)
    if row is None:
        row = UserRoadmapProgress(user_id=user.id)
        db.add(row)
    row.done = json.dumps(body.done)
    row.updated_at = datetime.now(timezone.utc)
    await db.commit()
    return ProgressOut(done=body.done, updated_at=row.updated_at)


@router.get("/api/admin/roadmap-progress", response_model=List[AdminProgressRow])
async def all_progress(admin=Depends(require_admin), db: AsyncSession = Depends(get_db)):
    users = (await db.execute(select(User))).scalars().all()
    progress = {p.user_id: p for p in (await db.execute(select(UserRoadmapProgress))).scalars()}
    members = (await db.execute(select(ClubMember))).scalars().all()

    by_user = {m.user_id: m for m in members if m.user_id}
    by_email = {m.student_email.lower(): m for m in members if m.student_email and not m.user_id}
    by_name: dict = {}
    for m in members:
        if m.user_id or m.student_email:  # these match their own account only
            continue
        for k in _name_keys(m.name):
            by_name.setdefault(k, m)

    rows = []
    for u in users:
        match = None
        m = by_user.get(u.id)
        if m:
            match = "linked"
        elif (u.email or "").lower() in by_email:
            m, match = by_email[(u.email or "").lower()], "email"
        else:
            m = next((by_name[k] for k in _name_keys(u.name) if k in by_name), None)
            match = "name" if m else None
        p = progress.get(u.id)
        rows.append(AdminProgressRow(
            user_id=u.id,
            name=u.name,
            email=u.email,
            picture=u.profile_image,
            last_login=u.last_login,
            member_id=m.id if m else None,
            member_linked=match == "linked",
            member_match=match,
            member_name=m.name if m else None,
            member_role=m.role if m else None,
            member_photo=m.photo if m else None,
            done=_load(p.done) if p else [],
            updated_at=p.updated_at if p else None,
        ))
    return rows


@router.put("/api/admin/roadmap-progress/link")
async def link_account(body: LinkBody, admin=Depends(require_admin), db: AsyncSession = Depends(get_db)):
    if await db.get(User, body.user_id) is None:
        raise HTTPException(status_code=404, detail="Account not found.")
    member = None
    if body.member_id is not None:
        member = await db.get(ClubMember, body.member_id)
        if member is None:
            raise HTTPException(status_code=404, detail="Club member not found.")
    # One account per member and one member per account.
    for m in (await db.execute(select(ClubMember).where(ClubMember.user_id == body.user_id))).scalars():
        m.user_id = None
    if member is not None:
        member.user_id = body.user_id
    await db.commit()
    return {"user_id": body.user_id, "member_id": body.member_id}
