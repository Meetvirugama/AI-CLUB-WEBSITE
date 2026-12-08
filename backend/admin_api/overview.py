"""
admin_api/overview.py
---------------------
The admin console's home page: one call with the state of the whole site.

  GET /api/admin/overview
      people      signed-in accounts, new and active in the last 7 days, club members by group
      events      by status, registrations (all time, last 7 days, per day for 14 days),
                  the next events with their registration counts, the latest registrations
      content     how many items each content section holds, and what is missing
      learning    roadmap and Weekly Veneza activity
      traffic     site visitors and page views over the last 7 days
"""

from datetime import date, datetime, timedelta, timezone
from typing import Dict, List, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from achievements.models import ClubAchievement
from analytics.models import AnalyticsEvent, AnalyticsSession
from auth.models import User
from db import get_db
from events.admin import require_admin
from events.models import ClubEvent
from events.status import IST
from home_topics.models import HomeTopic
from members.models import ClubMember
from news.models import ClubNews
from past_events.models import PastEvent
from projects.models import ClubProject
from registrations.models import EventRegistration
from resources.models import ClubResource
from roadmap_progress.models import UserRoadmapProgress
from weekly_veneza.models import UserWeeklyVenezaProgress, WeeklyVenezaWeek

from .members import GROUPS

router = APIRouter(prefix="/api/admin/overview", tags=["Admin · Overview"], dependencies=[Depends(require_admin)])

EVENT_STATUSES = ["registration_open", "upcoming", "registration_closed", "completed"]


class People(BaseModel):
    accounts: int
    new_7d: int
    active_7d: int
    members: Dict[str, int]          # core / member / alumni / total


class DayCount(BaseModel):
    date: str
    count: int


class EventRow(BaseModel):
    id: int
    title: str
    status: str
    date: Optional[str]
    registrations: int


class RecentRegistration(BaseModel):
    id: int
    event_id: int
    event_title: str
    user_name: str
    registered_at: datetime


class Events(BaseModel):
    total: int
    by_status: Dict[str, int]
    registrations: int
    registrations_7d: int
    registrations_by_day: List[DayCount]
    next_events: List[EventRow]
    recent_registrations: List[RecentRegistration]


class ContentItem(BaseModel):
    key: str
    label: str
    count: int
    note: Optional[str] = None


class Learning(BaseModel):
    roadmap_users: int
    roadmap_active_7d: int
    veneza_weeks: int
    veneza_current: Optional[str]
    veneza_completions_7d: int


class Traffic(BaseModel):
    visitors_7d: int
    sessions_7d: int
    page_views_7d: int


class Overview(BaseModel):
    generated_at: datetime
    people: People
    events: Events
    content: List[ContentItem]
    learning: Learning
    traffic: Traffic


async def _count(db: AsyncSession, stmt) -> int:
    return int(await db.scalar(stmt) or 0)


@router.get("", response_model=Overview)
async def overview(db: AsyncSession = Depends(get_db)):
    now = datetime.now(timezone.utc)
    week_ago = now - timedelta(days=7)

    # ── People ──────────────────────────────────────────────────────────────
    role_counts = dict((await db.execute(select(ClubMember.role, func.count()).group_by(ClubMember.role))).all())
    members = {g: sum(role_counts.get(r, 0) for r in roles) for g, roles in GROUPS.items()}
    members["total"] = sum(role_counts.values())
    people = People(
        accounts=await _count(db, select(func.count(User.id))),
        new_7d=await _count(db, select(func.count(User.id)).where(User.created_at >= week_ago)),
        active_7d=await _count(db, select(func.count(User.id)).where(User.last_login >= week_ago)),
        members=members,
    )

    # ── Events and registrations ────────────────────────────────────────────
    status_counts = dict((await db.execute(select(ClubEvent.status, func.count()).group_by(ClubEvent.status))).all())
    by_status = {s: int(status_counts.get(s, 0)) for s in EVENT_STATUSES}

    # Per day in Indian time, the club's own calendar.
    today = now.astimezone(IST).date()
    start = today - timedelta(days=13)
    since = datetime.combine(start, datetime.min.time(), tzinfo=IST)
    per_day: Dict[date, int] = {}
    for (at,) in (await db.execute(select(EventRegistration.registered_at).where(EventRegistration.registered_at >= since))).all():
        d = (at if at.tzinfo else at.replace(tzinfo=timezone.utc)).astimezone(IST).date()
        per_day[d] = per_day.get(d, 0) + 1
    registrations_by_day = [
        DayCount(date=str(start + timedelta(days=i)), count=per_day.get(start + timedelta(days=i), 0)) for i in range(14)
    ]

    reg_count = (
        select(EventRegistration.event_id, func.count().label("n")).group_by(EventRegistration.event_id).subquery()
    )
    event_day = func.coalesce(ClubEvent.event_start_date, ClubEvent.event_date)
    next_rows = (await db.execute(
        select(ClubEvent.id, ClubEvent.title, ClubEvent.status, event_day.label("day"), func.coalesce(reg_count.c.n, 0))
        .outerjoin(reg_count, reg_count.c.event_id == ClubEvent.id)
        .where(or_(ClubEvent.status != "completed", ClubEvent.status.is_(None)))
        .order_by(event_day.asc().nulls_last(), ClubEvent.id.desc())
        .limit(5)
    )).all()
    next_events = [
        EventRow(id=i, title=t or f"Event #{i}", status=s or "upcoming", date=str(d) if d else None, registrations=int(n))
        for i, t, s, d, n in next_rows
    ]

    recent_rows = (await db.execute(
        select(EventRegistration.id, EventRegistration.event_id, ClubEvent.title, User.name, EventRegistration.registered_at)
        .join(ClubEvent, ClubEvent.id == EventRegistration.event_id, isouter=True)
        .join(User, User.id == EventRegistration.user_id, isouter=True)
        .order_by(EventRegistration.registered_at.desc())
        .limit(6)
    )).all()
    recent = [
        RecentRegistration(id=i, event_id=e, event_title=t or f"Event #{e}", user_name=n or "Unknown", registered_at=at)
        for i, e, t, n, at in recent_rows
    ]

    events = Events(
        total=sum(status_counts.values()),
        by_status=by_status,
        registrations=await _count(db, select(func.count(EventRegistration.id))),
        registrations_7d=await _count(db, select(func.count(EventRegistration.id)).where(EventRegistration.registered_at >= week_ago)),
        registrations_by_day=registrations_by_day,
        next_events=next_events,
        recent_registrations=recent,
    )

    # ── Content ─────────────────────────────────────────────────────────────
    no_photo = await _count(db, select(func.count(ClubMember.id)).where(or_(ClubMember.photo.is_(None), ClubMember.photo == "")))
    no_demo = await _count(db, select(func.count(ClubProject.id)).where(or_(ClubProject.demo_link.is_(None), ClubProject.demo_link == "")))
    no_image = await _count(db, select(func.count(PastEvent.id)).where(or_(PastEvent.image_url.is_(None), PastEvent.image_url == "")))
    topics_active = await _count(db, select(func.count(HomeTopic.id)).where(HomeTopic.is_active.is_(True)))
    content = [
        ContentItem(key="members", label="Members", count=members["total"], note=f"{no_photo} without a photo" if no_photo else None),
        ContentItem(key="projects", label="Projects", count=await _count(db, select(func.count(ClubProject.id))),
                    note=f"{no_demo} without a demo" if no_demo else None),
        ContentItem(key="pastEvents", label="Past events", count=await _count(db, select(func.count(PastEvent.id))),
                    note=f"{no_image} without an image" if no_image else None),
        ContentItem(key="achievements", label="Achievements", count=await _count(db, select(func.count(ClubAchievement.id)))),
        ContentItem(key="news", label="News", count=await _count(db, select(func.count(ClubNews.id)))),
        ContentItem(key="resources", label="Resources", count=await _count(db, select(func.count(ClubResource.id)))),
        ContentItem(key="homeTopics", label="Homepage strip", count=await _count(db, select(func.count(HomeTopic.id))),
                    note=f"{topics_active} shown"),
    ]

    # ── Learning ────────────────────────────────────────────────────────────
    current = (await db.execute(
        select(WeeklyVenezaWeek.week_number, WeeklyVenezaWeek.title).where(WeeklyVenezaWeek.is_current.is_(True)).limit(1)
    )).first()
    learning = Learning(
        roadmap_users=await _count(db, select(func.count(UserRoadmapProgress.user_id)).where(UserRoadmapProgress.done != "[]")),
        roadmap_active_7d=await _count(db, select(func.count(UserRoadmapProgress.user_id)).where(UserRoadmapProgress.updated_at >= week_ago)),
        veneza_weeks=await _count(db, select(func.count(WeeklyVenezaWeek.id))),
        veneza_current=f"Week {current[0]} · {current[1]}" if current else None,
        veneza_completions_7d=await _count(db, select(func.count(UserWeeklyVenezaProgress.id)).where(UserWeeklyVenezaProgress.completed_at >= week_ago)),
    )

    # ── Traffic ─────────────────────────────────────────────────────────────
    traffic = Traffic(
        visitors_7d=await _count(db, select(func.count(func.distinct(AnalyticsSession.visitor_id))).where(AnalyticsSession.started_at >= week_ago)),
        sessions_7d=await _count(db, select(func.count(AnalyticsSession.id)).where(AnalyticsSession.started_at >= week_ago)),
        page_views_7d=await _count(db, select(func.count(AnalyticsEvent.id)).where(
            AnalyticsEvent.event_type == "PAGE_VIEW", AnalyticsEvent.timestamp >= week_ago)),
    )

    return Overview(generated_at=now, people=people, events=events, content=content, learning=learning, traffic=traffic)
