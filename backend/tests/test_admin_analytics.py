"""Admin console API: site and chatbot analytics."""

from datetime import date, datetime, timedelta, timezone

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import admin_api.analytics as mod
from analytics.models import AnalyticsEvent, AnalyticsSession
from chatbot.analytics.models import ChatDailyMetric, ChatUsageEvent, ProviderKeyStats
from db import get_db
from events.admin import require_admin
from main import app


@pytest_asyncio.fixture
async def client():
    engine = create_async_engine("sqlite+aiosqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
    async with engine.begin() as conn:
        for t in (AnalyticsSession, AnalyticsEvent, ChatDailyMetric, ChatUsageEvent, ProviderKeyStats):
            await conn.run_sync(lambda c, t=t: t.__table__.create(c))
    Session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    now = datetime.now(timezone.utc)
    today = now.date()
    async with Session() as s:
        s.add_all([
            AnalyticsSession(session_id="s1", visitor_id="v1", started_at=now - timedelta(hours=1), duration_sec=300, device_type="mobile", browser="Chrome"),
            AnalyticsSession(session_id="s2", visitor_id="v2", started_at=now - timedelta(days=2), duration_sec=40, device_type="desktop", browser="Safari"),
            AnalyticsSession(session_id="old", visitor_id="v3", started_at=now - timedelta(days=60), device_type="desktop"),
            AnalyticsEvent(session_id="s1", visitor_id="v1", event_type="PAGE_VIEW", page="/events", timestamp=now - timedelta(minutes=59)),
            AnalyticsEvent(session_id="s1", visitor_id="v1", event_type="PAGE_VIEW", page="/team", timestamp=now - timedelta(minutes=58)),
            AnalyticsEvent(session_id="s1", visitor_id="v1", event_type="CHATBOT_OPEN", page="/team", timestamp=now - timedelta(minutes=57)),
            AnalyticsEvent(session_id="s2", visitor_id="v2", event_type="PAGE_VIEW", page="/", timestamp=now - timedelta(days=2)),
            ChatDailyMetric(date=today, total_requests=10, successful=9, failed=1, latency_sum_ms=5000, input_tokens=100, output_tokens=50,
                            groq_requests=8, gemini_requests=2, knowledge=6, navigation=3, greetings=1),
            ChatDailyMetric(date=today - timedelta(days=3), total_requests=4, successful=4, latency_sum_ms=1200),
            ChatDailyMetric(date=today - timedelta(days=10), total_requests=20, successful=10, failed=10),  # previous 7-day period
            ChatDailyMetric(date=today - timedelta(days=40), total_requests=99, successful=99),  # outside both
            ChatUsageEvent(id=1, created_at=now - timedelta(minutes=5), date=today, request_type="knowledge", provider="groq", provider_key_idx=1,
                           model="llama", input_tokens=100, output_tokens=20, latency_ms=900, status="success", fallback_used=False),
            ChatUsageEvent(id=2, created_at=now - timedelta(minutes=2), date=today, request_type="knowledge", provider="groq", provider_key_idx=2,
                           model="llama", input_tokens=0, output_tokens=0, latency_ms=300, status="rate_limited", fallback_used=True),
            ChatUsageEvent(id=3, created_at=now - timedelta(minutes=1), date=today, request_type="greeting", provider=None, provider_key_idx=None,
                           model=None, input_tokens=0, output_tokens=0, latency_ms=0, status="success", fallback_used=False),
            ChatUsageEvent(id=4, created_at=now - timedelta(days=20), date=today - timedelta(days=20), request_type="knowledge", provider="gemini",
                           provider_key_idx=1, model="flash", input_tokens=1, output_tokens=1, latency_ms=1, status="success", fallback_used=False),
        ])
        await s.commit()

    async def _db():
        async with Session() as s:
            yield s

    app.dependency_overrides[get_db] = _db
    app.dependency_overrides[require_admin] = lambda: object()
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c
    app.dependency_overrides.clear()
    await engine.dispose()


@pytest.mark.asyncio
async def test_sessions_page_and_detail(client):
    page = (await client.get("/api/admin/analytics/sessions?days=7")).json()
    assert page["total"] == 2 and [s["session_id"] for s in page["items"]] == ["s1", "s2"]
    s1 = page["items"][0]
    assert s1["page_views"] == 2 and s1["events"] == 3 and s1["landing_page"] == "/events"

    assert [s["session_id"] for s in (await client.get("/api/admin/analytics/sessions?days=7&device=desktop")).json()["items"]] == ["s2"]
    assert [s["session_id"] for s in (await client.get("/api/admin/analytics/sessions?days=7&sort=duration&order=asc")).json()["items"]] == ["s2", "s1"]
    assert (await client.get("/api/admin/analytics/sessions?days=90")).json()["total"] == 3

    d = (await client.get("/api/admin/analytics/sessions/s1")).json()
    assert [e["page"] for e in d["events"]] == ["/events", "/team", "/team"] and d["device_type"] == "mobile"
    assert (await client.get("/api/admin/analytics/sessions/nope")).status_code == 404
    assert (await client.get("/api/admin/analytics/sessions?days=0")).status_code == 422


@pytest.mark.asyncio
async def test_chatbot_report(client):
    r = (await client.get("/api/admin/analytics/chatbot?days=7")).json()
    t = r["totals"]
    assert t["requests"] == 14 and t["successful"] == 13 and t["success_rate"] == 92.9 and t["avg_latency_ms"] == 442.9
    assert t["topics"]["knowledge"] == 6 and t["groq_requests"] == 8
    assert r["previous"]["requests"] == 20 and r["previous"]["success_rate"] == 50.0
    assert len(r["by_day"]) == 7 and r["by_day"][-1]["requests"] == 10 and r["by_day"][-1]["tokens"] == 150
    assert sum(d["requests"] for d in r["by_day"]) == 14
    assert r["status"]["today_requests"] == 10 and isinstance(r["status"]["ready"], bool)
    assert [(m["model"], m["requests"], m["failures"]) for m in r["models"]] == [("llama", 2, 1)]  # flash is outside 7 days
    assert isinstance(r["keys"], list)


@pytest.mark.asyncio
async def test_chatbot_requests_page(client):
    page = (await client.get("/api/admin/analytics/chatbot/requests?days=7")).json()
    assert page["total"] == 3 and [x["id"] for x in page["items"]] == [3, 2, 1]
    assert page["items"][1]["key_label"] == "Groq Key 02" and page["items"][0]["key_label"] is None
    assert [x["id"] for x in (await client.get("/api/admin/analytics/chatbot/requests?days=7&status=failed")).json()["items"]] == [2]
    assert [x["id"] for x in (await client.get("/api/admin/analytics/chatbot/requests?days=30&kind=knowledge")).json()["items"]] == [2, 1, 4]


@pytest.mark.asyncio
async def test_site_report_fills_every_day(client, monkeypatch):
    calls = []

    async def overview(db, days, until=None):
        calls.append(until)
        return {"unique_visitors": 5 if until is None else 3, "sessions": 0, "page_views": 0, "avg_session_duration": None, "bounce_rate": None}

    today = datetime.now(timezone.utc).date()

    async def daily(db, days):
        return [{"date": today.isoformat(), "unique_visitors": 4, "sessions": 5, "page_views": 9}]

    async def empty(db, days):
        return []

    async def devices(db, days):
        return {"devices": [], "browsers": []}

    monkeypatch.setattr(mod.site_queries, "get_traffic_overview", overview)
    monkeypatch.setattr(mod.site_queries, "get_daily_traffic", daily)
    for name in ("get_hourly_traffic", "get_page_stats", "get_action_breakdown"):
        monkeypatch.setattr(mod.site_queries, name, empty)
    monkeypatch.setattr(mod.site_queries, "get_device_breakdown", devices)

    r = (await client.get("/api/admin/analytics/site?days=7")).json()
    assert r["totals"]["unique_visitors"] == 5 and r["previous"]["unique_visitors"] == 3
    assert calls[0] is None and calls[1] is not None
    assert len(r["by_day"]) == 7 and r["by_day"][-1] == {"date": today.isoformat(), "visitors": 4, "sessions": 5, "page_views": 9}
    assert r["by_day"][0]["visitors"] == 0


@pytest.mark.asyncio
async def test_traffic_overview_window():
    """The real overview query, for a window that ends before now (the 'previous period')."""
    from analytics import queries as q

    engine = create_async_engine("sqlite+aiosqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
    async with engine.begin() as conn:
        for t in (AnalyticsSession, AnalyticsEvent):
            await conn.run_sync(lambda c, t=t: t.__table__.create(c))
    Session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    now = datetime.now(timezone.utc)
    async with Session() as s:
        s.add_all([
            AnalyticsEvent(session_id="a", visitor_id="v1", event_type="PAGE_VIEW", page="/", timestamp=now - timedelta(days=1)),
            AnalyticsEvent(session_id="b", visitor_id="v2", event_type="PAGE_VIEW", page="/", timestamp=now - timedelta(days=10)),
            AnalyticsEvent(session_id="b", visitor_id="v2", event_type="PAGE_VIEW", page="/x", timestamp=now - timedelta(days=10)),
        ])
        await s.commit()
        cur = await q.get_traffic_overview(s, 7)
        prev = await q.get_traffic_overview(s, 7, until=now - timedelta(days=7))
    await engine.dispose()
    assert cur["unique_visitors"] == 1 and cur["page_views"] == 1 and cur["bounce_rate"] == 100.0
    assert prev["unique_visitors"] == 1 and prev["page_views"] == 2 and prev["bounce_rate"] == 0.0
