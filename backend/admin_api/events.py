"""
admin_api/events.py
-------------------
Event and registration lists for the admin console.

  GET /api/admin/events                 list: ?q= &status= &category= &sort=date|title|registrations|created
  GET /api/admin/events/summary         counts by status, registrations, the next event
  GET /api/admin/registrations          every event's registrations: ?event_id= &q= &kind=team|individual
                                        &sort=registered|name|event
  GET /api/admin/registrations/summary  ?event_id= : totals, teams, and registrations per day for 14 days

Creating, editing and deleting events stays in events/routes.py, which validates dates and
team sizes and works out the status. A registration's detail, edit, delete and CSV export
stay in admin/routes.py. This router must be included before admin/routes.py, whose
/api/admin/registrations/{id} would otherwise catch /summary.
"""

from datetime import date, datetime, time, timedelta, timezone
from typing import Dict, List, Literal, Optional

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from auth.models import User
from db import get_db
from events.admin import require_admin
from events.models import ClubEvent
from events.status import IST, compute_status
from forms.models import FormField, FormTemplate
from registrations.models import EventRegistration, Team, TeamMember

from .common import ListParams, Page, page_of, paginate

router = APIRouter(tags=["Admin · Events"], dependencies=[Depends(require_admin)])

STATUSES = ("registration_open", "upcoming", "registration_closed", "completed")


# ─── Schemas ──────────────────────────────────────────────────────────────────


class AdminEvent(BaseModel):
    id: int
    title: Optional[str]
    description: Optional[str]
    banner: Optional[str]
    category: Optional[str]
    venue: Optional[str]
    contact_email: Optional[str]
    event_type: Optional[str]
    min_team_size: Optional[int]
    max_team_size: Optional[int]
    event_date: Optional[date]
    event_start_date: Optional[date]
    event_end_date: Optional[date]
    start_time: Optional[time]
    end_time: Optional[time]
    registration_start: Optional[datetime]
    registration_end: Optional[datetime]
    status: str
    winners: Optional[str]
    winner_link: Optional[str]
    registration_link: Optional[str]
    created_at: datetime
    registration_count: int
    field_count: int


class EventsSummary(BaseModel):
    total: int
    by_status: Dict[str, int]
    registrations: int
    next_event: Optional[dict]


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


# ─── Events ───────────────────────────────────────────────────────────────────


def _live_status(e: ClubEvent) -> str:
    """The status right now, so a list never shows one that went stale since the last write."""
    try:
        return compute_status(
            event_end_date=e.event_end_date or e.event_start_date or e.event_date,
            end_time=e.end_time, registration_start=e.registration_start, registration_end=e.registration_end,
        )
    except Exception:
        return e.status or "upcoming"


@router.get("/api/admin/events", response_model=Page[AdminEvent])
async def list_events(
    params: ListParams = Depends(),
    status: Optional[Literal["registration_open", "upcoming", "registration_closed", "completed"]] = None,
    category: Optional[str] = Query(None, max_length=60),
    db: AsyncSession = Depends(get_db),
):
    regs = select(EventRegistration.event_id, func.count().label("n")).group_by(EventRegistration.event_id).subquery()
    fields = (
        select(FormTemplate.event_id, func.count(FormField.id).label("n"))
        .join(FormField, FormField.template_id == FormTemplate.id).group_by(FormTemplate.event_id).subquery()
    )
    day = func.coalesce(ClubEvent.event_start_date, ClubEvent.event_date)
    stmt = select(ClubEvent).outerjoin(regs, regs.c.event_id == ClubEvent.id)
    if status:
        stmt = stmt.where(ClubEvent.status == status)
    if category:
        stmt = stmt.where(func.lower(ClubEvent.category) == category.lower())
    if like := params.like():
        stmt = stmt.where(or_(*(c.ilike(like, escape="\\") for c in (ClubEvent.title, ClubEvent.venue, ClubEvent.description, ClubEvent.category))))
    sorts = {"date": day, "title": func.lower(ClubEvent.title), "registrations": func.coalesce(regs.c.n, 0), "created": ClubEvent.created_at}
    if params.sort in sorts:
        col = sorts[params.sort]
        stmt = stmt.order_by((col.desc() if params.order == "desc" else col.asc()).nulls_last(), ClubEvent.id.desc())
    else:
        stmt = stmt.order_by(day.desc().nulls_last(), ClubEvent.id.desc())  # newest event first
    rows, total = await paginate(db, stmt, params)

    ids = [e.id for e in rows]
    reg_n = dict((await db.execute(select(regs.c.event_id, regs.c.n).where(regs.c.event_id.in_(ids or [0])))).all())
    field_n = dict((await db.execute(select(fields.c.event_id, fields.c.n).where(fields.c.event_id.in_(ids or [0])))).all())
    items = [
        AdminEvent(
            **{k: getattr(e, k) for k in AdminEvent.model_fields if k not in ("status", "registration_count", "field_count")},
            status=_live_status(e), registration_count=int(reg_n.get(e.id, 0)), field_count=int(field_n.get(e.id, 0)),
        )
        for e in rows
    ]
    return page_of(items, total, params)


@router.get("/api/admin/events/summary", response_model=EventsSummary)
async def events_summary(db: AsyncSession = Depends(get_db)):
    events = (await db.execute(select(ClubEvent))).scalars().all()
    by_status = {s: 0 for s in STATUSES}
    for e in events:
        by_status[_live_status(e)] = by_status.get(_live_status(e), 0) + 1
    today = datetime.now(IST).date()
    upcoming = sorted(
        (e for e in events if (e.event_start_date or e.event_date) and (e.event_start_date or e.event_date) >= today),
        key=lambda e: e.event_start_date or e.event_date,
    )
    nxt = upcoming[0] if upcoming else None
    return EventsSummary(
        total=len(events), by_status=by_status,
        registrations=int(await db.scalar(select(func.count(EventRegistration.id))) or 0),
        next_event={"id": nxt.id, "title": nxt.title, "date": str(nxt.event_start_date or nxt.event_date)} if nxt else None,
    )


# ─── Registrations ────────────────────────────────────────────────────────────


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
