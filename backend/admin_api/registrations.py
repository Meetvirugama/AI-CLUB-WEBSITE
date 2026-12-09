"""
admin_api/registrations.py
--------------------------
Registrations in the admin console.

  GET    /api/admin/registrations           every event's registrations: ?event_id= &q= &kind=team|individual
                                            &sort=registered|name|event
  GET    /api/admin/registrations/summary   ?event_id= : totals, teams, and registrations per day for 14 days
  GET    /api/admin/registrations/export    ?event_id= : one event's registrations as a CSV download
  GET    /api/admin/registrations/{id}      one registration: answers, team, uploaded files
  PATCH  /api/admin/registrations/{id}      change the team name, or the registrant's name or email
  DELETE /api/admin/registrations/{id}      delete it with its answers, team and files
  GET    /api/admin/files/{path}            an uploaded file, as a download (stored links use this path)

Edits and deletes are written to the audit log.
"""

import json
import re
from datetime import date, datetime, timedelta, timezone
from typing import Dict, List, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse, Response
from pydantic import BaseModel, Field
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from admin.queries import delete_registration, export_registrations_csv, log_audit_action, registration_detail_admin
from admin.schemas import AdminRegistrationDetail, TeamDetail, TeamMemberDetail, UploadedFileDetail
from auth.models import User
from db import get_db
from events.admin import require_admin
from events.models import ClubEvent
from events.status import IST
from registrations.models import EventRegistration, Team, TeamMember

from .common import ListParams, Page, page_of

router = APIRouter(tags=["Admin · Registrations"], dependencies=[Depends(require_admin)])


# ─── Schemas ──────────────────────────────────────────────────────────────────


class AdminRegistrationRow(BaseModel):
    id: int
    event_id: int
    event_title: str
    event_type: Optional[str]
    user_id: int
    user_name: str
    user_email: str
    team_name: Optional[str]
    team_size: int                  # people in the team, the leader included; 1 for individuals
    registered_at: datetime


class DayCount(BaseModel):
    date: str
    count: int


class RegistrationsSummary(BaseModel):
    total: int
    last_7d: int
    teams: int
    people: int                     # registrants plus their team members
    by_day: List[DayCount]


class RegistrationPatch(BaseModel):
    user_name: Optional[str] = Field(None, max_length=255)
    user_email: Optional[str] = Field(None, max_length=255)
    team_name: Optional[str] = Field(None, max_length=255)


# ─── Lists ────────────────────────────────────────────────────────────────────

@router.get("/api/admin/registrations", response_model=Page[AdminRegistrationRow])
async def list_registrations(
    params: ListParams = Depends(),
    event_id: Optional[int] = None,
    kind: Optional[Literal["team", "individual"]] = None,
    db: AsyncSession = Depends(get_db),
):
    members = (
        select(Team.registration_id, func.count(TeamMember.id).label("n"))
        .join(TeamMember, TeamMember.team_id == Team.id).group_by(Team.registration_id).subquery()
    )
    stmt = (
        select(EventRegistration, ClubEvent.title, ClubEvent.event_type, User.name, User.email, func.coalesce(members.c.n, 0))
        .join(ClubEvent, ClubEvent.id == EventRegistration.event_id, isouter=True)
        .join(User, User.id == EventRegistration.user_id, isouter=True)
        .outerjoin(members, members.c.registration_id == EventRegistration.id)
    )
    if event_id is not None:
        stmt = stmt.where(EventRegistration.event_id == event_id)
    if kind == "team":
        stmt = stmt.where(EventRegistration.team_name.is_not(None), EventRegistration.team_name != "")
    elif kind == "individual":
        stmt = stmt.where(or_(EventRegistration.team_name.is_(None), EventRegistration.team_name == ""))
    if like := params.like():
        stmt = stmt.where(or_(*(c.ilike(like, escape="\\") for c in (User.name, User.email, EventRegistration.team_name, ClubEvent.title))))
    sorts = {"registered": EventRegistration.registered_at, "name": func.lower(User.name), "event": func.lower(ClubEvent.title)}
    col = sorts.get(params.sort or "registered", EventRegistration.registered_at)
    desc = params.order == "desc" if params.sort else True
    stmt = stmt.order_by(col.desc() if desc else col.asc(), EventRegistration.id.desc())

    total = int(await db.scalar(select(func.count()).select_from(stmt.order_by(None).subquery())) or 0)
    rows = (await db.execute(stmt.limit(params.page_size).offset((params.page - 1) * params.page_size))).all()
    items = [
        AdminRegistrationRow(
            id=r.id, event_id=r.event_id, event_title=title or f"Event #{r.event_id}", event_type=etype,
            user_id=r.user_id, user_name=name or "Unknown", user_email=email or "", team_name=r.team_name or None,
            team_size=1 + int(n) if r.team_name else 1, registered_at=r.registered_at,
        )
        for r, title, etype, name, email, n in rows
    ]
    return page_of(items, total, params)


@router.get("/api/admin/registrations/summary", response_model=RegistrationsSummary)
async def registrations_summary(event_id: Optional[int] = None, db: AsyncSession = Depends(get_db)):
    where = [EventRegistration.event_id == event_id] if event_id is not None else []
    rows = (await db.execute(select(EventRegistration.registered_at, EventRegistration.team_name, EventRegistration.id).where(*where))).all()
    member_count = int(await db.scalar(
        select(func.count(TeamMember.id)).join(Team, Team.id == TeamMember.team_id)
        .join(EventRegistration, EventRegistration.id == Team.registration_id).where(*where)
    ) or 0)

    now = datetime.now(timezone.utc)
    today = now.astimezone(IST).date()
    start = today - timedelta(days=13)
    per_day: Dict[date, int] = {}
    last_7d = 0
    for at, *_ in rows:
        at = at if at.tzinfo else at.replace(tzinfo=timezone.utc)
        last_7d += at >= now - timedelta(days=7)
        d = at.astimezone(IST).date()
        if d >= start:
            per_day[d] = per_day.get(d, 0) + 1
    teams = sum(bool(t) for _, t, _ in rows)
    return RegistrationsSummary(
        total=len(rows), last_7d=last_7d, teams=teams, people=len(rows) + member_count,
        by_day=[DayCount(date=str(start + timedelta(days=i)), count=per_day.get(start + timedelta(days=i), 0)) for i in range(14)],
    )


def _plain(v):
    """Audit states as plain JSON (dates as text)."""
    return json.loads(json.dumps(v, default=str)) if v is not None else None


# ─── One registration ─────────────────────────────────────────────────────────


@router.get("/api/admin/registrations/export")
async def export_csv(event_id: int, db: AsyncSession = Depends(get_db)):
    if await db.get(ClubEvent, event_id) is None:
        raise HTTPException(status_code=404, detail="Event not found.")
    csv_content, title = await export_registrations_csv(db, event_id)
    name = re.sub(r"[^\w\-.]", "_", title or "event")[:60]
    return Response(
        content=csv_content.encode("utf-8-sig"),  # the BOM makes Excel read it as UTF-8
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{name}_registrations.csv"', "Cache-Control": "no-store"},
    )


def _detail(row: dict) -> AdminRegistrationDetail:
    t = row.get("team")
    team = TeamDetail(
        id=t["id"], team_name=t["team_name"], leader_id=t["leader_id"],
        members=[TeamMemberDetail(id=m["id"], member_name=m["member_name"], member_email=m["member_email"]) for m in t.get("members", [])],
    ) if t else None
    files = [
        UploadedFileDetail(
            id=f["id"], field_id=f["field_id"], field_label=f.get("field_label") or f"field_{f['field_id']}",
            file_url=f["file_url"], original_name=f.get("original_name"), uploaded_at=f["uploaded_at"],
        )
        for f in row.get("uploaded_files", [])
    ]
    return AdminRegistrationDetail(
        id=row["id"], event_id=row["event_id"], event_title=row.get("event_title") or f"Event #{row['event_id']}",
        user_id=row["user_id"], user_name=row.get("user_name") or "", user_email=row.get("user_email") or "",
        team_name=row.get("team_name"), registered_at=row["registered_at"],
        responses_flat=row.get("responses_flat", {}), team=team, uploaded_files=files,
    )


@router.get("/api/admin/registrations/{registration_id}", response_model=AdminRegistrationDetail)
async def get_registration(registration_id: int, db: AsyncSession = Depends(get_db)):
    row = await registration_detail_admin(db, registration_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Registration not found.")
    return _detail(row)


@router.patch("/api/admin/registrations/{registration_id}", response_model=AdminRegistrationDetail)
async def update_registration(
    registration_id: int, body: RegistrationPatch, admin=Depends(require_admin), db: AsyncSession = Depends(get_db),
):
    reg = await db.get(EventRegistration, registration_id)
    if reg is None:
        raise HTTPException(status_code=404, detail="Registration not found.")
    data = body.model_dump(exclude_unset=True)
    before = {"team_name": reg.team_name}
    if "team_name" in data:
        reg.team_name = (data["team_name"] or "").strip() or None
    if "user_name" in data or "user_email" in data:
        user = await db.get(User, reg.user_id)
        if user is not None:
            before.update(user_name=user.name, user_email=user.email)
            if data.get("user_name"):
                user.name = data["user_name"].strip()
            if data.get("user_email"):
                user.email = data["user_email"].strip()
    await db.commit()
    await log_audit_action(
        session=db, admin_id=admin.id, admin_email=admin.email, action="EDIT_REGISTRATION",
        entity_type="EventRegistration", entity_id=str(registration_id), before_state=_plain(before), after_state=_plain(data),
    )
    return await get_registration(registration_id, db)


@router.delete("/api/admin/registrations/{registration_id}")
async def remove_registration(registration_id: int, admin=Depends(require_admin), db: AsyncSession = Depends(get_db)):
    before = await registration_detail_admin(db, registration_id)
    if before is None or not await delete_registration(db, registration_id):
        raise HTTPException(status_code=404, detail="Registration not found.")
    await log_audit_action(
        session=db, admin_id=admin.id, admin_email=admin.email, action="DELETE_REGISTRATION",
        entity_type="EventRegistration", entity_id=str(registration_id), before_state=_plain(before), after_state=None,
    )
    return {"deleted": registration_id}


@router.get("/api/admin/files/{filename:path}", response_class=FileResponse)
async def uploaded_file(filename: str):
    from forms.file_handler import get_upload_dir
    upload_dir = get_upload_dir().resolve()
    # Containment is checked before touching the filesystem, by path components (not a string
    # prefix), so a path outside the folder can't be probed or served.
    try:
        path = (upload_dir / filename).resolve()
        path.relative_to(upload_dir)
    except (ValueError, OSError):
        raise HTTPException(status_code=404, detail="File not found")
    if not path.is_file():
        raise HTTPException(status_code=404, detail="File not found")
    # Uploads are untrusted bytes: always a download, never rendered in this origin.
    return FileResponse(
        path=path, media_type="application/octet-stream", filename=path.name,
        headers={
            "Content-Disposition": f'attachment; filename="{path.name}"',
            "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "default-src 'none'; sandbox",
        },
    )
