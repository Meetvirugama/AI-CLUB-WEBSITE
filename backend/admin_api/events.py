"""
admin_api/events.py
-------------------
Events in the admin console (Create Event and Manage Events).

  GET    /api/admin/events          list: ?q= &status= &category= &sort=date|title|registrations|created
  GET    /api/admin/events/summary  counts by status, registrations, the next event
  GET    /api/admin/events/{id}     one event
  POST   /api/admin/events          create
  PATCH  /api/admin/events/{id}     change the fields sent
  DELETE /api/admin/events/{id}     delete, with its form and registrations

Writes go through events.service, which checks dates and team sizes and works out the status.
"""

from datetime import date, datetime, time
from typing import Dict, List, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status as http
from pydantic import BaseModel
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from db import get_db
from events.admin import require_admin
from events.models import ClubEvent
from events.schemas import EventCreateRequest, EventUpdateRequest
from events.service import create_event, delete_event, update_event
from events.status import IST, compute_status
from forms.models import FormField, FormTemplate
from registrations.models import EventRegistration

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


async def _rows(db: AsyncSession, events: List[ClubEvent]) -> List[AdminEvent]:
    """Events as admin rows, with their registration and form-field counts."""
    ids = [e.id for e in events] or [0]
    reg_n = dict((await db.execute(
        select(EventRegistration.event_id, func.count()).where(EventRegistration.event_id.in_(ids)).group_by(EventRegistration.event_id)
    )).all())
    field_n = dict((await db.execute(
        select(FormTemplate.event_id, func.count(FormField.id)).join(FormField, FormField.template_id == FormTemplate.id)
        .where(FormTemplate.event_id.in_(ids)).group_by(FormTemplate.event_id)
    )).all())
    return [
        AdminEvent(
            **{k: getattr(e, k) for k in AdminEvent.model_fields if k not in ("status", "registration_count", "field_count")},
            status=_live_status(e), registration_count=int(reg_n.get(e.id, 0)), field_count=int(field_n.get(e.id, 0)),
        )
        for e in events
    ]


async def _one(db: AsyncSession, event_id: int) -> AdminEvent:
    e = await db.get(ClubEvent, event_id, populate_existing=True)
    if e is None:
        raise HTTPException(status_code=404, detail="Event not found.")
    return (await _rows(db, [e]))[0]


@router.get("/api/admin/events", response_model=Page[AdminEvent])
async def list_events(
    params: ListParams = Depends(),
    status: Optional[Literal["registration_open", "upcoming", "registration_closed", "completed"]] = None,
    category: Optional[str] = Query(None, max_length=60),
    db: AsyncSession = Depends(get_db),
):
    regs = select(EventRegistration.event_id, func.count().label("n")).group_by(EventRegistration.event_id).subquery()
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

    return page_of(await _rows(db, rows), total, params)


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


@router.get("/api/admin/events/{event_id}", response_model=AdminEvent)
async def get_event(event_id: int, db: AsyncSession = Depends(get_db)):
    return await _one(db, event_id)


@router.post("/api/admin/events", response_model=AdminEvent, status_code=http.HTTP_201_CREATED)
async def create(body: EventCreateRequest, db: AsyncSession = Depends(get_db)):
    ev = await create_event(db, body)
    return await _one(db, ev.id)


@router.patch("/api/admin/events/{event_id}", response_model=AdminEvent)
async def update(event_id: int, body: EventUpdateRequest, db: AsyncSession = Depends(get_db)):
    try:
        await update_event(db, event_id, body)
    except ValueError:
        raise HTTPException(status_code=404, detail="Event not found.")
    return await _one(db, event_id)


@router.delete("/api/admin/events/{event_id}")
async def delete(event_id: int, db: AsyncSession = Depends(get_db)):
    if not await delete_event(db, event_id):
        raise HTTPException(status_code=404, detail="Event not found.")
    return {"deleted": event_id}
