"""Admin console API: news and resources (the shared CRUD builder)."""

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from db import get_db
from events.admin import require_admin
from main import app
from news.models import ClubNews
from resources.models import ClubResource


@pytest_asyncio.fixture
async def client():
    engine = create_async_engine("sqlite+aiosqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
    async with engine.begin() as conn:
        for t in (ClubNews.__table__, ClubResource.__table__):
            await conn.run_sync(lambda c, t=t: t.create(c))
    Session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with Session() as s:
        s.add_all([
            ClubNews(id=1, title="GPT-6 released", link="https://x.ai/a", image_url="https://x.ai/a.png"),
            ClubNews(id=2, title="New Kaggle contest", sources="Kaggle"),
            ClubResource(id=1, title="Intro to ML", description="", resource_type="VIDEO", url="https://y.tube/1", group_name="Start Here", order_no=0),
            ClubResource(id=2, title="Deep Learning Book", description="", resource_type="BOOK", url="https://dlbook.org", group_name="Going Deeper", order_no=1),
            ClubResource(id=3, title="Attention paper", description="", resource_type="PAPER", url="https://arxiv.org/1", group_name="Going Deeper", order_no=2),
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
async def test_news_list_search_filter_and_writes(client):
    page = (await client.get("/api/admin/news")).json()
    assert page["total"] == 2 and page["pages"] == 1
    assert [n["title"] for n in (await client.get("/api/admin/news?q=kaggle")).json()["items"]] == ["New Kaggle contest"]
    assert [n["id"] for n in (await client.get("/api/admin/news?has_image=true")).json()["items"]] == [1]
    assert (await client.get("/api/admin/news/summary")).json() == {"total": 2, "added_30d": 2, "with_image": 1, "with_link": 1}

    r = await client.post("/api/admin/news", json={"title": "  ", "link": "x.com"})
    assert r.status_code == 422
    assert {e["field"] for e in r.json()["errors"]} == {"title", "link"}

    r = await client.post("/api/admin/news", json={"title": " Llama 5 ", "link": "https://meta.ai", "description": "  "})
    assert r.status_code == 201, r.text
    item = r.json()
    assert item["title"] == "Llama 5" and item["description"] is None

    r = await client.patch(f"/api/admin/news/{item['id']}", json={"sources": "Meta"})
    assert r.json()["sources"] == "Meta" and r.json()["title"] == "Llama 5"
    assert (await client.put(f"/api/admin/news/{item['id']}", json={"title": "Llama 5.1"})).json()["title"] == "Llama 5.1"
    assert (await client.delete(f"/api/admin/news/{item['id']}")).json() == {"deleted": item["id"]}
    assert (await client.delete(f"/api/admin/news/{item['id']}")).status_code == 404


@pytest.mark.asyncio
async def test_resources_filters_summary_reorder(client):
    page = (await client.get("/api/admin/resources")).json()
    assert [r["id"] for r in page["items"]] == [1, 2, 3]  # by order
    assert [r["id"] for r in (await client.get("/api/admin/resources?type=book")).json()["items"]] == [2]
    assert [r["id"] for r in (await client.get("/api/admin/resources?group=Going Deeper")).json()["items"]] == [2, 3]

    s = (await client.get("/api/admin/resources/summary")).json()
    assert s["total"] == 3 and s["by_type"] == {"VIDEO": 1, "BOOK": 1, "PAPER": 1}
    assert s["groups"] == [{"name": "Start Here", "count": 1}, {"name": "Going Deeper", "count": 2}]

    r = await client.post("/api/admin/resources", json={"title": "Karpathy", "resource_type": "video", "url": "https://k.ai", "group_name": "Start Here"})
    assert r.status_code == 201, r.text
    assert r.json()["resource_type"] == "VIDEO" and r.json()["order_no"] == 3  # goes last
    assert (await client.post("/api/admin/resources", json={"title": "x", "resource_type": "a very long type name here", "url": "https://k.ai", "group_name": "g"})).status_code == 422
    r = await client.post("/api/admin/resources", json={"title": "x", "resource_type": "tools", "url": "https://k.ai", "group_name": "g"})
    assert r.status_code == 201 and r.json()["resource_type"] == "TOOLS"

    assert (await client.post("/api/admin/resources/reorder", json={"ids": [3, 2]})).json() == {"reordered": 2}
    assert [r["id"] for r in (await client.get("/api/admin/resources?group=Going Deeper")).json()["items"]] == [3, 2]
    assert (await client.post("/api/admin/resources/reorder", json={"ids": [99]})).status_code == 404
