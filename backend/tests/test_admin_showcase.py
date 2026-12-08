"""Admin console API: past events and achievements."""

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from achievements.models import ClubAchievement
from db import get_db
from events.admin import require_admin
from main import app
from past_events.models import PastEvent


@pytest_asyncio.fixture
async def client():
    engine = create_async_engine("sqlite+aiosqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
    async with engine.begin() as conn:
        for t in (PastEvent.__table__, ClubAchievement.__table__):
            await conn.run_sync(lambda c, t=t: t.create(c))
    Session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with Session() as s:
        s.add_all([
            PastEvent(id=1, title="BuildNight", category="competition", sort_order=0, participants=120, winners="Team Nova", image_url="/b.jpg"),
            PastEvent(id=2, title="Talk on RAG", category="seminar", sort_order=-1, participants=60),
            PastEvent(id=3, title="Workshop", category="workshop", sort_order=2),
            ClubAchievement(id=1, title="ICPC Regionals", student="Asha", category="ICPC", icon="Trophy"),
            ClubAchievement(id=2, title="Hackathon win", student="Ravi", category="Hackathon", image_url="/h.jpg"),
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
async def test_past_events(client):
    items = (await client.get("/api/admin/past-events")).json()["items"]
    assert [e["id"] for e in items] == [2, 1, 3]  # same order as the public page
    assert [e["id"] for e in (await client.get("/api/admin/past-events?has_winners=true")).json()["items"]] == [1]
    assert [e["id"] for e in (await client.get("/api/admin/past-events?has_image=false&category=Seminar")).json()["items"]] == [2]
    s = (await client.get("/api/admin/past-events/summary")).json()
    assert s["total"] == 3 and s["participants"] == 180 and s["with_winners"] == 1 and s["without_image"] == 2

    r = await client.post("/api/admin/past-events", json={"title": "Kaggle Night", "category": " Competition ", "participants": 40, "winner_link": "nope"})
    assert r.status_code == 422 and {e["field"] for e in r.json()["errors"]} == {"winner_link"}
    r = await client.post("/api/admin/past-events", json={"title": "Kaggle Night", "category": " Competition ", "participants": 40})
    assert r.status_code == 201 and r.json()["category"] == "competition" and r.json()["sort_order"] == 0

    assert (await client.post("/api/admin/past-events/reorder", json={"ids": [3, 1, 2, r.json()["id"]]})).status_code == 200
    assert [e["id"] for e in (await client.get("/api/admin/past-events?sort=order")).json()["items"]] == [3, 1, 2, r.json()["id"]]


@pytest.mark.asyncio
async def test_achievements(client):
    items = (await client.get("/api/admin/achievements?sort=title&order=asc")).json()["items"]
    assert [a["title"] for a in items] == ["Hackathon win", "ICPC Regionals"]
    assert [a["id"] for a in (await client.get("/api/admin/achievements?category=icpc")).json()["items"]] == [1]
    assert (await client.get("/api/admin/achievements/summary")).json() == {
        "total": 2, "with_image": 1, "categories": [{"name": "ICPC", "count": 1}, {"name": "Hackathon", "count": 1}]}

    assert (await client.post("/api/admin/achievements", json={"title": "x", "icon": "Rocket"})).status_code == 422
    r = await client.post("/api/admin/achievements", json={"title": "Kaggle Expert", "student": "Neha"})
    assert r.status_code == 201 and r.json()["icon"] == "Award"
    assert (await client.patch(f"/api/admin/achievements/{r.json()['id']}", json={"icon": "Star"})).json()["icon"] == "Star"
