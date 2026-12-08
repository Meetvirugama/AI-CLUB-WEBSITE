"""Admin console API: Weekly Veneza weeks and resources."""

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from auth.models import User
from db import get_db
from events.admin import require_admin
from main import app
from weekly_veneza.models import UserWeeklyVenezaProgress, WeeklyVenezaResource, WeeklyVenezaWeek

BASE = "/api/admin/weekly-veneza"


@pytest_asyncio.fixture
async def client():
    engine = create_async_engine("sqlite+aiosqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
    async with engine.begin() as conn:
        for t in (User.__table__, WeeklyVenezaWeek.__table__, WeeklyVenezaResource.__table__, UserWeeklyVenezaProgress.__table__):
            await conn.run_sync(lambda c, t=t: t.create(c))
    Session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with Session() as s:
        s.add_all([
            User(id=1, google_id="g1", name="A", email="a@x.in"),
            User(id=2, google_id="g2", name="B", email="b@x.in"),
            WeeklyVenezaWeek(id=1, week_number=1, title="Python", is_current=False, status="past"),
            WeeklyVenezaWeek(id=2, week_number=2, title="Transformers", is_current=True, status="current"),
            WeeklyVenezaResource(id=1, week_id=2, title="Attention", description="", resource_type="PAPER", url="https://a.org", est_minutes=60, order_no=0),
            WeeklyVenezaResource(id=2, week_id=2, title="Karpathy GPT", description="", resource_type="VIDEO", url="https://y.t", est_minutes=120, order_no=1),
            UserWeeklyVenezaProgress(id=1, user_id=1, resource_id=1),
            UserWeeklyVenezaProgress(id=2, user_id=1, resource_id=2),
            UserWeeklyVenezaProgress(id=3, user_id=2, resource_id=1),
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
async def test_weeks_counts_and_current(client):
    weeks = (await client.get(f"{BASE}/weeks")).json()
    assert [w["week_number"] for w in weeks] == [2, 1]
    w2 = weeks[0]
    assert w2["resource_count"] == 2 and w2["total_minutes"] == 180 and w2["learners"] == 2 and w2["finished"] == 1

    s = (await client.get(f"{BASE}/summary")).json()
    assert s["weeks"] == 2 and s["current"]["week_number"] == 2 and s["learners"] == 2 and s["resources"] == 2

    assert (await client.post(f"{BASE}/weeks", json={"week_number": 2, "title": "Dup"})).status_code == 409
    assert (await client.post(f"{BASE}/weeks", json={"week_number": 3, "title": "Diffusion", "target_date": "2026-02-30"})).status_code == 422
    r = await client.post(f"{BASE}/weeks", json={"week_number": 3, "title": "Diffusion", "target_date": "2026-12-20"})
    assert r.status_code == 201 and r.json()["status"] == "upcoming" and r.json()["is_current"] is False

    r = await client.post(f"{BASE}/weeks/{r.json()['id']}/make-current")
    assert r.json()["is_current"] is True and r.json()["status"] == "current"
    by_num = {w["week_number"]: w for w in (await client.get(f"{BASE}/weeks")).json()}
    assert by_num[2]["is_current"] is False and by_num[2]["status"] == "past" and by_num[1]["status"] == "past"

    assert (await client.patch(f"{BASE}/weeks/1", json={"title": "Python basics"})).json()["title"] == "Python basics"


@pytest.mark.asyncio
async def test_resources_and_delete(client):
    res = (await client.get(f"{BASE}/weeks/2/resources")).json()
    assert [(r["id"], r["completions"]) for r in res] == [(1, 2), (2, 1)]

    r = await client.post(f"{BASE}/resources", json={"week_id": 2, "title": "Annotated", "url": "https://h.ai", "resource_type": "article"})
    assert r.status_code == 201 and r.json()["order_no"] == 2 and r.json()["resource_type"] == "ARTICLE" and r.json()["est_minutes"] == 45
    assert (await client.post(f"{BASE}/resources", json={"week_id": 99, "title": "x", "url": "https://h.ai"})).status_code == 404

    assert (await client.post(f"{BASE}/resources/reorder", json={"ids": [r.json()["id"], 2, 1]})).status_code == 200
    assert [x["id"] for x in (await client.get(f"{BASE}/weeks/2/resources")).json()] == [r.json()["id"], 2, 1]

    assert (await client.put(f"{BASE}/resources/1", json={"est_minutes": 30})).json()["est_minutes"] == 30
    assert (await client.delete(f"{BASE}/resources/1")).json() == {"deleted": 1}

    assert (await client.delete(f"{BASE}/weeks/2")).json() == {"deleted": 2}
    assert [w["id"] for w in (await client.get(f"{BASE}/weeks")).json()] == [1]
    assert (await client.get(f"{BASE}/summary")).json()["resources"] == 0
