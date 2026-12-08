"""
admin_api/analytics.py
----------------------
The admin console's analytics pages: site traffic and the club chatbot.

  GET /api/admin/analytics/site?days=30 (1-90)
      totals and the same totals for the period before (for the change), visitors per day
      (every day of the range, zeros included), visits by hour, top pages, tracked actions,
      devices and browsers
  GET /api/admin/analytics/sessions?days=&device=&sort=started|duration|pages&order=&page=&page_size=
      visits, newest first, as a page
  GET /api/admin/analytics/sessions/{session_id}
      one visit, step by step
  GET /api/admin/analytics/chatbot?days=30 (1-90)
      requests, success rate, latency and tokens for the period and the period before,
      requests per day, what people asked about, Groq/Gemini split

Visits store no personal data: a random visitor id per browser, the device type and the browser.
The chatbot figures are daily roll-ups and never include what people typed.
"""

import math
from datetime import date, datetime, timedelta, timezone
from typing import Any, Dict, List, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from analytics import queries as site_queries
from analytics.models import AnalyticsEvent, AnalyticsSession
from chatbot.analytics.models import ChatDailyMetric
from db import get_db
from events.admin import require_admin

from .common import MAX_PAGE_SIZE, Page

router = APIRouter(prefix="/api/admin/analytics", tags=["Admin: analytics"], dependencies=[Depends(require_admin)])



def _range(days: int) -> List[date]:
    today = datetime.now(timezone.utc).date()
    return [today - timedelta(days=days - 1 - i) for i in range(days)]


# ─── Site ─────────────────────────────────────────────────────────────────────


@router.get("/site")
async def site_report(days: int = Query(30, ge=1, le=90), db: AsyncSession = Depends(get_db)) -> Dict[str, Any]:
    now = datetime.now(timezone.utc)
    totals = await site_queries.get_traffic_overview(db, days)
    previous = await site_queries.get_traffic_overview(db, days, until=now - timedelta(days=days))
    daily = {p["date"]: p for p in await site_queries.get_daily_traffic(db, days)}
    by_day = [
        {
            "date": d.isoformat(),
            "visitors": daily.get(d.isoformat(), {}).get("unique_visitors", 0),
            "sessions": daily.get(d.isoformat(), {}).get("sessions", 0),
            "page_views": daily.get(d.isoformat(), {}).get("page_views", 0),
        }
        for d in _range(days)
    ]
    return {
        "days": days,
        "totals": totals,
        "previous": previous,
        "by_day": by_day,
        "hourly": await site_queries.get_hourly_traffic(db, days),
        "pages": await site_queries.get_page_stats(db, days),
        "actions": await site_queries.get_action_breakdown(db, days),
        "devices": await site_queries.get_device_breakdown(db, days),
    }


class SessionRow(BaseModel):
    session_id: str
    visitor_id: str
    started_at: datetime
    duration_sec: Optional[float]
    device_type: Optional[str]
    browser: Optional[str]
    os: Optional[str]
    page_views: int
    events: int
    landing_page: Optional[str]


@router.get("/sessions", response_model=Page[SessionRow])
async def list_sessions(
    days: int = Query(30, ge=1, le=90),
    device: Optional[str] = Query(None, max_length=32),
    sort: Literal["started", "duration", "pages"] = Query("started"),
    order: Literal["asc", "desc"] = Query("desc"),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=MAX_PAGE_SIZE),
    db: AsyncSession = Depends(get_db),
):
    since = datetime.now(timezone.utc) - timedelta(days=days)
    counts = (
        select(
            AnalyticsEvent.session_id.label("sid"),
            func.count().label("events"),
            func.sum(case((AnalyticsEvent.event_type == "PAGE_VIEW", 1), else_=0)).label("page_views"),
            func.min(AnalyticsEvent.id).label("first_id"),
        )
        .group_by(AnalyticsEvent.session_id)
        .subquery()
    )
    page_views = func.coalesce(counts.c.page_views, 0)
    base = (
        select(AnalyticsSession, func.coalesce(counts.c.events, 0), page_views, counts.c.first_id)
        .outerjoin(counts, counts.c.sid == AnalyticsSession.session_id)
        .where(AnalyticsSession.started_at >= since)
    )
    if device:
        base = base.where(func.coalesce(AnalyticsSession.device_type, "unknown") == device.lower())

    total = int(await db.scalar(select(func.count()).select_from(base.subquery())) or 0)
    col = {"started": AnalyticsSession.started_at, "duration": AnalyticsSession.duration_sec, "pages": page_views}[sort]
    ordered = base.order_by(col.desc().nulls_last() if order == "desc" else col.asc().nulls_last(), AnalyticsSession.id.desc())
    rows = (await db.execute(ordered.limit(page_size).offset((page - 1) * page_size))).all()

    first_ids = [r[3] for r in rows if r[3] is not None]
    landing: Dict[int, Optional[str]] = {}
    if first_ids:
        landing = dict((await db.execute(select(AnalyticsEvent.id, AnalyticsEvent.page).where(AnalyticsEvent.id.in_(first_ids)))).all())

    items = [
        SessionRow(
            session_id=s.session_id, visitor_id=s.visitor_id, started_at=s.started_at, duration_sec=s.duration_sec,
            device_type=s.device_type, browser=s.browser, os=s.os, page_views=int(pv or 0), events=int(ev or 0),
            landing_page=landing.get(first_id),
        )
        for s, ev, pv, first_id in rows
    ]
    return Page(items=items, total=total, page=page, page_size=page_size, pages=max(1, math.ceil(total / page_size)))


@router.get("/sessions/{session_id}")
async def session_detail(session_id: str, db: AsyncSession = Depends(get_db)):
    s = await db.scalar(select(AnalyticsSession).where(AnalyticsSession.session_id == session_id))
    if s is None:
        raise HTTPException(404, "Visit not found.")
    events = (await db.execute(
        select(AnalyticsEvent).where(AnalyticsEvent.session_id == session_id).order_by(AnalyticsEvent.timestamp, AnalyticsEvent.id)
    )).scalars().all()
    return {
        "session_id": s.session_id,
        "visitor_id": s.visitor_id,
        "started_at": s.started_at,
        "duration_sec": s.duration_sec,
        "device_type": s.device_type,
        "browser": s.browser,
        "os": s.os,
        "events": [{"id": e.id, "event_type": e.event_type, "page": e.page, "timestamp": e.timestamp, "meta": e.meta} for e in events],
    }


# ─── Chatbot ──────────────────────────────────────────────────────────────────

_SUMS = ("total_requests", "successful", "failed", "rate_limited", "fallbacks", "input_tokens", "output_tokens",
         "latency_sum_ms", "groq_requests", "gemini_requests",
         "knowledge", "navigation", "greetings", "out_of_scope", "restricted", "no_answer")


def _period(rows: List[ChatDailyMetric]) -> Dict[str, Any]:
    t = {k: sum(getattr(r, k) or 0 for r in rows) for k in _SUMS}
    req = t["total_requests"]
    return {
        "requests": req,
        "successful": t["successful"],
        "failed": t["failed"],
        "rate_limited": t["rate_limited"],
        "fallbacks": t["fallbacks"],
        "success_rate": round(t["successful"] / req * 100, 1) if req else None,
        "avg_latency_ms": round(t["latency_sum_ms"] / req, 1) if req else None,
        "input_tokens": t["input_tokens"],
        "output_tokens": t["output_tokens"],
        "groq_requests": t["groq_requests"],
        "gemini_requests": t["gemini_requests"],
        "topics": {k: t[k] for k in ("knowledge", "navigation", "greetings", "out_of_scope", "restricted", "no_answer")},
    }


@router.get("/chatbot")
async def chatbot_report(days: int = Query(30, ge=1, le=90), db: AsyncSession = Depends(get_db)) -> Dict[str, Any]:
    span = _range(days)
    start = span[0]
    prev_start = start - timedelta(days=days)
    rows = (await db.execute(select(ChatDailyMetric).where(ChatDailyMetric.date >= prev_start))).scalars().all()
    current = [r for r in rows if r.date >= start]
    by_date = {r.date: r for r in current}
    return {
        "days": days,
        "totals": _period(current),
        "previous": _period([r for r in rows if r.date < start]),
        "by_day": [
            {
                "date": d.isoformat(),
                "requests": by_date[d].total_requests if d in by_date else 0,
                "failed": by_date[d].failed if d in by_date else 0,
                "tokens": (by_date[d].input_tokens + by_date[d].output_tokens) if d in by_date else 0,
            }
            for d in span
        ],
    }
