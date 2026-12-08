"""Admin console API: event and registration lists."""

from datetime import date, datetime, timedelta, timezone

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from auth.models import User
from db import get_db
from events.admin import require_admin
from events.models import ClubEvent
from forms.models import FormField, FormTemplate
from main import app
from registrations.models import EventRegistration, RegistrationResponse, Team, TeamMember, UploadedFile


@pytest_asyncio.fixture
async def client():
    engine = create_async_engine("sqlite+aiosqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
    async with engine.begin() as conn:
        for t in (User, ClubEvent, FormTemplate, FormField, EventRegistration, RegistrationResponse, Team, TeamMember, UploadedFile):
            await conn.run_sync(lambda c, t=t: t.__table__.create(c))
    Session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    now = datetime.now(timezone.utc)
    async with Session() as s:
        s.add_all([
            User(id=1, google_id="g1", name="Asha Patel", email="asha@x.in"),
            User(id=2, google_id="g2", name="Ravi Shah", email="ravi@x.in"),
            ClubEvent(id=1, title="GenAI Buildathon", category="hackathon", event_type="team", min_team_size=2, max_team_size=4,
                      status="registration_open", event_start_date=date.today() + timedelta(days=10),
                      registration_start=now - timedelta(days=1), registration_end=now + timedelta(days=5)),
            ClubEvent(id=2, title="Old talk", category="talk", event_type="individual", status="completed",
                      event_start_date=date(2025, 1, 1), event_end_date=date(2025, 1, 1),
                      start_time=datetime(2025, 1, 1, 10).time(), end_time=datetime(2025, 1, 1, 12).time()),
            FormTemplate(id=1, event_id=1),
            FormField(id=1, template_id=1, label="GitHub", field_type="text"),
            FormField(id=2, template_id=1, label="Idea", field_type="textarea"),
            EventRegistration(id=1, event_id=1, user_id=1, team_name="Nova", registered_at=now - timedelta(hours=2)),
            EventRegistration(id=2, event_id=2, user_id=2, registered_at=now - timedelta(days=30)),
            Team(id=1, event_id=1, registration_id=1, leader_id=1, team_name="Nova"),
            TeamMember(id=1, team_id=1, member_name="Kunal", member_email="k@x.in"),
            TeamMember(id=2, team_id=1, member_name="Neha", member_email="n@x.in"),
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
async def test_event_list_and_summary(client):
    page = (await client.get("/api/admin/events")).json()
    assert [e["title"] for e in page["items"]] == ["GenAI Buildathon", "Old talk"]  # newest event first
    ev = page["items"][0]
    assert ev["registration_count"] == 1 and ev["field_count"] == 2 and ev["status"] == "registration_open"
    assert page["items"][1]["status"] == "completed"

    assert [e["id"] for e in (await client.get("/api/admin/events?status=completed")).json()["items"]] == [2]
    assert [e["id"] for e in (await client.get("/api/admin/events?q=build")).json()["items"]] == [1]
    assert [e["id"] for e in (await client.get("/api/admin/events?sort=registrations&order=asc&category=talk")).json()["items"]] == [2]

    s = (await client.get("/api/admin/events/summary")).json()
    assert s["total"] == 2 and s["by_status"]["registration_open"] == 1 and s["registrations"] == 2
    assert s["next_event"]["id"] == 1


@pytest.mark.asyncio
async def test_registration_list_and_summary(client):
    page = (await client.get("/api/admin/registrations")).json()
    assert [r["id"] for r in page["items"]] == [1, 2]  # newest first
    nova = page["items"][0]
    assert nova["team_name"] == "Nova" and nova["team_size"] == 3 and nova["user_email"] == "asha@x.in"
    assert page["items"][1]["team_size"] == 1

    assert [r["id"] for r in (await client.get("/api/admin/registrations?event_id=2")).json()["items"]] == [2]
    assert [r["id"] for r in (await client.get("/api/admin/registrations?kind=team")).json()["items"]] == [1]
    assert [r["id"] for r in (await client.get("/api/admin/registrations?q=ravi")).json()["items"]] == [2]

    s = (await client.get("/api/admin/registrations/summary?event_id=1")).json()
    assert s["total"] == 1 and s["teams"] == 1 and s["people"] == 3 and s["last_7d"] == 1
    assert len(s["by_day"]) == 14 and sum(d["count"] for d in s["by_day"]) == 1
    assert (await client.get("/api/admin/registrations/summary")).json()["total"] == 2
