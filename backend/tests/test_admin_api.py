"""Admin console API: member and project lists (search, filters, sort, paging) and typed writes."""

import json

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
from members.models import ClubMember
from projects.models import ClubProject


@pytest_asyncio.fixture
async def client():
    engine = create_async_engine("sqlite+aiosqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
    async with engine.begin() as conn:
        for t in (User.__table__, ClubMember.__table__, ClubProject.__table__):
            await conn.run_sync(lambda c, t=t: t.create(c))
    Session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with Session() as s:
        s.add_all([
            User(id=1, google_id="g1", name="202301001 202301001", email="202301001@dau.ac.in"),
            ClubMember(id=1, name="Parth Agrawal", role="Convenor", order_no=0, description="Leads the club",
                       photo="/p.jpg", student_email="202301001@dau.ac.in", skills='["ML", "Python"]'),
            ClubMember(id=2, name="Akshat Makwana", role="Member", order_no=5),
            ClubMember(id=3, name="Old Timer", role="Alumni", order_no=9, description="Graduated"),
            ClubProject(id=1, title="AURA", author="Parth Agrawal", author_id=1, tags='["RAG", "LLM"]',
                        demo_link="https://aura.app", contributors="Akshat Makwana"),
            ClubProject(id=2, title="Kaggle Notebook", author="Someone", tags="Python, ML"),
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
async def test_member_list_filters_sort_and_page(client):
    page = (await client.get("/api/admin/members")).json()
    assert page["total"] == 3 and page["pages"] == 1
    assert [m["name"] for m in page["items"]] == ["Parth Agrawal", "Akshat Makwana", "Old Timer"]  # by order
    parth = page["items"][0]
    assert parth["skills"] == ["ML", "Python"] and parth["has_account"] is True and parth["project_count"] == 1
    assert page["items"][1]["project_count"] == 1  # Akshat is a contributor to AURA

    assert [m["name"] for m in (await client.get("/api/admin/members?group=core")).json()["items"]] == ["Parth Agrawal"]
    assert [m["name"] for m in (await client.get("/api/admin/members?missing=bio")).json()["items"]] == ["Akshat Makwana"]
    assert [m["name"] for m in (await client.get("/api/admin/members?q=akshat")).json()["items"]] == ["Akshat Makwana"]
    by_name = (await client.get("/api/admin/members?sort=name&order=desc")).json()["items"]
    assert [m["name"] for m in by_name] == ["Parth Agrawal", "Old Timer", "Akshat Makwana"]

    paged = (await client.get("/api/admin/members?page=2&page_size=2")).json()
    assert paged["total"] == 3 and paged["pages"] == 2 and [m["name"] for m in paged["items"]] == ["Old Timer"]

    summary = (await client.get("/api/admin/members/summary")).json()
    assert summary == {"total": 3, "core": 1, "member": 1, "alumni": 1, "with_student_email": 1,
                       "with_account": 1, "missing_photo": 2, "missing_bio": 1}


@pytest.mark.asyncio
async def test_member_writes_validate(client):
    res = await client.post("/api/admin/members", json={
        "name": "  New   Person ", "role": "Core Member", "skills": "DL, dl, Web", "student_email": "202401999",
    })
    assert res.status_code == 201, res.text
    m = res.json()
    assert m["name"] == "New Person" and m["skills"] == ["DL", "Web"] and m["student_email"] == "202401999@dau.ac.in"
    assert m["order_no"] == 99

    assert (await client.post("/api/admin/members", json={"name": "X", "role": "Boss"})).status_code == 422
    assert (await client.post("/api/admin/members", json={"name": "   "})).status_code == 422
    assert (await client.patch("/api/admin/members/2", json={"year": "9th Year"})).status_code == 422
    assert (await client.patch("/api/admin/members/2", json={"role": None})).status_code == 422

    # Renaming a member renames the author on their projects.
    res = await client.patch("/api/admin/members/1", json={"name": "Parth A.", "interests": ["Agents"]})
    assert res.status_code == 200 and res.json()["interests"] == ["Agents"]
    projects = (await client.get("/api/admin/projects?author_id=1")).json()["items"]
    assert projects[0]["author"] == "Parth A."

    # Deleting a member keeps their projects, unlinked.
    assert (await client.delete("/api/admin/members/1")).status_code == 200
    aura = (await client.get("/api/admin/projects?q=aura")).json()["items"][0]
    assert aura["author_id"] is None and aura["author_member"] is None
    assert (await client.delete("/api/admin/members/1")).status_code == 404


@pytest.mark.asyncio
async def test_project_list_and_writes(client):
    page = (await client.get("/api/admin/projects")).json()
    assert page["total"] == 2
    aura = next(p for p in page["items"] if p["title"] == "AURA")
    assert aura["tags"] == ["RAG", "LLM"] and aura["contributors"] == ["Akshat Makwana"]
    assert aura["author_member"]["role"] == "Convenor"
    kaggle = next(p for p in page["items"] if p["title"] == "Kaggle Notebook")
    assert kaggle["tags"] == ["Python", "ML"]  # comma-separated legacy tags

    assert [p["title"] for p in (await client.get("/api/admin/projects?has_demo=true")).json()["items"]] == ["AURA"]
    assert [p["title"] for p in (await client.get("/api/admin/projects?sort=title")).json()["items"]] == ["AURA", "Kaggle Notebook"]

    summary = (await client.get("/api/admin/projects/summary")).json()
    assert summary["total"] == 2 and summary["with_demo"] == 1 and summary["linked_to_member"] == 1
    assert {"tag": "ML", "count": 1} in summary["top_tags"]

    # New clients send lists; older ones a JSON string of tags and comma-separated contributors.
    res = await client.post("/api/admin/projects", json={"title": "Agent", "author_id": 2, "tags": ["Agents", " "], "contributors": ["A", "B"]})
    assert res.status_code == 201, res.text
    new = res.json()
    assert new["author"] == "Akshat Makwana" and new["tags"] == ["Agents"] and new["contributors"] == ["A", "B"]
    res = await client.put(f"/api/admin/projects/{new['id']}", json={"tags": json.dumps(["x", "y"]), "contributors": "C, D"})
    assert res.status_code == 200 and res.json()["tags"] == ["x", "y"] and res.json()["contributors"] == ["C", "D"]
    assert (await client.patch(f"/api/admin/projects/{new['id']}", json={"author_id": 999})).status_code == 422
    assert (await client.post("/api/admin/projects", json={"title": ""})).status_code == 422
    assert (await client.delete(f"/api/admin/projects/{new['id']}")).status_code == 200


@pytest.mark.asyncio
async def test_admin_api_requires_admin(client):
    app.dependency_overrides.pop(require_admin)
    for method, url in [("get", "/api/admin/members"), ("get", "/api/admin/members/summary"),
                        ("post", "/api/admin/members"), ("patch", "/api/admin/members/1"), ("delete", "/api/admin/members/1"),
                        ("get", "/api/admin/projects"), ("post", "/api/admin/projects"), ("delete", "/api/admin/projects/1")]:
        res = await client.request(method.upper(), url, json={} if method in ("post", "patch") else None)
        assert res.status_code in (401, 403), (method, url, res.status_code)
