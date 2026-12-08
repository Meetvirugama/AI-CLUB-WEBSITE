"""Admin console API: the site overview on the admin home page."""

from datetime import date, datetime, timedelta, timezone

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import main  # noqa: F401  (registers every model on Base)
from auth.models import User
from db import Base, get_db
from events.admin import require_admin
from events.models import ClubEvent
from home_topics.models import HomeTopic
from main import app
from members.models import ClubMember
from projects.models import ClubProject
from registrations.models import EventRegistration
from weekly_veneza.models import WeeklyVenezaWeek


@pytest_asyncio.fixture
async def client():
    engine = create_async_engine("sqlite+aiosqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
    async with engine.begin() as conn:
        # Every table but the chatbot's, which needs Postgres-only types.
        tables = [t for name, t in Base.metadata.tables.items() if not name.startswith("chatbot")]
        await conn.run_sync(lambda c: Base.metadata.create_all(c, tables=tables))
    Session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    now = datetime.now(timezone.utc)
    async with Session() as s:
        s.add_all([
            User(id=1, google_id="g1", name="Asha", email="a@x.in", created_at=now - timedelta(days=30), last_login=now),
            User(id=2, google_id="g2", name="Ravi", email="r@x.in", created_at=now - timedelta(days=2), last_login=now - timedelta(days=2)),
            ClubMember(id=1, name="Lead", role="Convenor", photo="/p.jpg"),
            ClubMember(id=2, name="New", role="Member"),
            ClubProject(id=1, title="AURA", demo_link="https://a.app"),
            ClubEvent(id=1, title="Hackathon", status="registration_open", event_start_date=date.today() + timedelta(days=5)),
            ClubEvent(id=2, title="Old talk", status="completed"),
            EventRegistration(id=1, event_id=1, user_id=1, registered_at=now - timedelta(days=1)),
            EventRegistration(id=2, event_id=1, user_id=2, registered_at=now - timedelta(days=20)),
            HomeTopic(id=1, label="LLMs", is_active=True),
            HomeTopic(id=2, label="Hidden", is_active=False),
            WeeklyVenezaWeek(id=1, week_number=3, title="Transformers", is_current=True),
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
async def test_overview_counts_the_whole_site(client):
    r = await client.get("/api/admin/overview")
    assert r.status_code == 200, r.text
    o = r.json()

    assert o["people"] == {"accounts": 2, "new_7d": 1, "active_7d": 2,
                           "members": {"core": 1, "member": 1, "alumni": 0, "total": 2}}

    ev = o["events"]
    assert ev["total"] == 2 and ev["by_status"]["registration_open"] == 1 and ev["by_status"]["completed"] == 1
    assert ev["registrations"] == 2 and ev["registrations_7d"] == 1
    assert len(ev["registrations_by_day"]) == 14 and sum(d["count"] for d in ev["registrations_by_day"]) == 1
    assert [e["title"] for e in ev["next_events"]] == ["Hackathon"] and ev["next_events"][0]["registrations"] == 2
    assert [x["user_name"] for x in ev["recent_registrations"]] == ["Asha", "Ravi"]
    assert "user_email" not in ev["recent_registrations"][0]

    content = {c["key"]: c for c in o["content"]}
    assert content["members"]["note"] == "1 without a photo"
    assert content["projects"]["note"] is None
    assert content["homeTopics"]["count"] == 2 and content["homeTopics"]["note"] == "1 shown"

    assert o["learning"]["veneza_current"] == "Week 3 · Transformers"
    assert o["traffic"] == {"visitors_7d": 0, "sessions_7d": 0, "page_views_7d": 0}
