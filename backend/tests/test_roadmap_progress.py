"""LearnPath roadmap progress: a user's own save/load, and the admin overview with club roles."""

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from auth.middleware import get_current_user
from auth.models import User
from events.admin import require_admin
from main import app
from members.models import ClubMember
from projects.models import ClubProject
from roadmap_progress.models import UserRoadmapProgress
from roadmap_progress.routes import get_db


@pytest_asyncio.fixture
async def ctx():
    engine = create_async_engine("sqlite+aiosqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
    async with engine.begin() as conn:
        for t in (User.__table__, ClubMember.__table__, ClubProject.__table__, UserRoadmapProgress.__table__):
            await conn.run_sync(lambda c, t=t: t.create(c))
    Session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with Session() as s:
        s.add_all([
            User(id=1, google_id="g1", name="MAKWANA AKSHAT", email="a@dau.ac.in"),
            User(id=2, google_id="g2", name="Parth Agrawal", email="p@dau.ac.in"),
            User(id=3, google_id="g3", name="Someone Else", email="s@dau.ac.in"),
            ClubMember(id=10, name="Akshat Makwana", role="Member", order_no=1),
            ClubMember(id=11, name="Parth Agrawal", role="Convenor", order_no=0),
        ])
        await s.commit()

    async def _db():
        async with Session() as s:
            yield s

    state = {"user": None}
    app.dependency_overrides[get_db] = _db
    app.dependency_overrides[get_current_user] = lambda: state["user"]
    app.dependency_overrides[require_admin] = lambda: object()
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c, state
    app.dependency_overrides.clear()
    await engine.dispose()


@pytest.mark.asyncio
async def test_save_and_admin_overview(ctx):
    client, state = ctx
    state["user"] = User(id=1, google_id="g1", name="MAKWANA AKSHAT", email="a@dau.ac.in")
    assert (await client.get("/api/roadmap/progress")).json()["done"] == []

    res = await client.put("/api/roadmap/progress", json={"done": ["gc1__watch", "gc1__t1", "gc1__t1", "bad key", "x"]})
    assert res.status_code == 200
    assert (await client.get("/api/roadmap/progress")).json()["done"] == ["gc1__t1", "gc1__watch"]

    rows = {r["user_id"]: r for r in (await client.get("/api/admin/roadmap-progress")).json()}
    assert rows[1]["member_role"] == "Member" and rows[1]["member_name"] == "Akshat Makwana"
    assert rows[1]["done"] == ["gc1__t1", "gc1__watch"]
    assert rows[2]["member_role"] == "Convenor" and rows[2]["done"] == []
    assert rows[3]["member_role"] is None


@pytest.mark.asyncio
async def test_admin_links_account_to_member(ctx):
    client, _ = ctx
    # Account 3 is named by student ID; link it to Parth, who then no longer matches account 2 by name.
    assert (await client.put("/api/admin/roadmap-progress/link", json={"user_id": 3, "member_id": 11})).status_code == 200
    rows = {r["user_id"]: r for r in (await client.get("/api/admin/roadmap-progress")).json()}
    assert rows[3]["member_role"] == "Convenor" and rows[3]["member_linked"] is True
    assert rows[2]["member_role"] is None
    assert rows[1]["member_linked"] is False  # still matched by name

    assert (await client.put("/api/admin/roadmap-progress/link", json={"user_id": 3, "member_id": None})).status_code == 200
    rows = {r["user_id"]: r for r in (await client.get("/api/admin/roadmap-progress")).json()}
    assert rows[3]["member_role"] is None and rows[2]["member_role"] == "Convenor"
    assert (await client.put("/api/admin/roadmap-progress/link", json={"user_id": 99, "member_id": 11})).status_code == 404


@pytest.mark.asyncio
async def test_matches_by_student_email(ctx):
    client, _ = ctx
    # Account 3 is named by student ID; Parth's student email is that account's email.
    res = await client.patch("/api/admin/members/11", json={"student_email": " S@DAU.AC.IN "})
    assert res.status_code == 200 and res.json()["student_email"] == "s@dau.ac.in"
    rows = {r["user_id"]: r for r in (await client.get("/api/admin/roadmap-progress")).json()}
    assert rows[3]["member_role"] == "Convenor" and rows[3]["member_match"] == "email"
    assert rows[2]["member_role"] is None  # no longer matched by name
    assert rows[1]["member_match"] == "name"

    # A bare student ID becomes the DAU email; nonsense is refused.
    res = await client.patch("/api/admin/members/10", json={"student_email": "202301001"})
    assert res.json()["student_email"] == "202301001@dau.ac.in"
    assert (await client.patch("/api/admin/members/10", json={"student_email": "not an email"})).status_code == 422

    # Admins see it; the public list never does.
    admin_list = (await client.get("/api/admin/members?page_size=200")).json()["items"]
    assert {m["id"]: m["student_email"] for m in admin_list}[11] == "s@dau.ac.in"
    public = (await client.get("/api/members")).json()
    assert all("student_email" not in m for m in public)


@pytest.mark.asyncio
async def test_admin_overview_requires_admin(ctx):
    client, _ = ctx
    app.dependency_overrides.pop(require_admin)
    app.dependency_overrides.pop(get_current_user)
    assert (await client.get("/api/admin/roadmap-progress")).status_code in (401, 403)
    assert (await client.put("/api/admin/roadmap-progress/link", json={"user_id": 1})).status_code in (401, 403)
    assert (await client.get("/api/admin/members")).status_code in (401, 403)
