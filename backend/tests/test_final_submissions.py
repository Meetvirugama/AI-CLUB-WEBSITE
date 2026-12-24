"""Exercise real multipart parsing and persistence for event final submissions."""

import json
from pathlib import Path
from types import SimpleNamespace

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from auth.middleware import get_current_user
from auth.models import User
from db import get_db
from events.models import ClubEvent
from forms.models import FormField, FormTemplate
from forms.routes import get_db as get_form_db
from main import app
from registrations.models import EventRegistration
from submissions.models import (
    EventSubmission, SubmissionField, SubmissionFile, SubmissionResponse, SubmissionTemplate,
)


CSV = b"id,prediction\n1,12.5\n"


@pytest_asyncio.fixture
async def submission_ctx(tmp_path, monkeypatch):
    # Keep every test's database and uploaded files isolated from production.
    monkeypatch.setenv("UPLOAD_DIR", str(tmp_path))
    monkeypatch.setenv("UPLOAD_BASE_URL", "/api/admin/files")
    engine = create_async_engine("sqlite+aiosqlite://", poolclass=StaticPool)
    async with engine.begin() as conn:
        for model in (
            User, ClubEvent, EventRegistration, FormTemplate, FormField, SubmissionTemplate, SubmissionField,
            EventSubmission, SubmissionResponse, SubmissionFile,
        ):
            await conn.run_sync(model.__table__.create)
    Session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with Session() as db:
        db.add(User(id=1, google_id="submission-test", name="Participant", email="test@dau.ac.in"))
        db.add(ClubEvent(id=1, title="Forecasting Challenge", event_type="individual"))
        db.add(EventRegistration(id=1, event_id=1, user_id=1))
        # Distinct registration fields reproduce the production route collision.
        db.add(FormTemplate(id=1, event_id=1))
        db.add(FormField(id=1, template_id=1, label="Full Name", field_type="text", required=True))
        db.add(FormField(id=2, template_id=1, label="College Email", field_type="email", required=True))
        db.add(SubmissionTemplate(id=1, event_id=1, is_open=True))
        db.add(SubmissionField(id=1, template_id=1, label="Notebook link", field_type="text", required=True))
        db.add(SubmissionField(
            id=2, template_id=1, label="Selected Submission File (.csv)", field_type="file",
            required=True, file_max_size_kb=1,
            file_allowed_types="text/csv,application/vnd.ms-excel,text/plain",
        ))
        await db.commit()

    async def local_db():
        async with Session() as db:
            yield db

    previous_overrides = app.dependency_overrides.copy()
    app.dependency_overrides[get_db] = local_db
    app.dependency_overrides[get_form_db] = local_db
    app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(id=1)
    try:
        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
            yield client, Session, tmp_path
    finally:
        app.dependency_overrides.clear()
        app.dependency_overrides.update(previous_overrides)
        await engine.dispose()


def multipart(filename="submission.csv"):
    return {"data": json.dumps({"responses": {"1": "https://example.test/notebook", "2": filename}})}


async def optional_file(Session):
    async with Session() as db:
        field = await db.get(SubmissionField, 2)
        field.required = False
        await db.commit()


@pytest.mark.asyncio
async def test_required_csv_is_saved_and_returned(submission_ctx):
    client, Session, upload_dir = submission_ctx
    response = await client.post(
        "/api/events/1/submit", data=multipart(), files={"2": ("submission.csv", CSV, "text/csv")},
    )
    assert response.status_code == 201, response.text
    submission = response.json()["submission"]
    assert submission["responses_by_field_id"]["1"] == "https://example.test/notebook"
    assert len(submission["uploaded_files"]) == 1
    uploaded = submission["uploaded_files"][0]
    assert uploaded["original_name"] == "submission.csv"
    assert uploaded["field_id"] == 2
    assert submission["responses_by_field_id"]["2"] == uploaded["file_url"]
    async with Session() as db:
        record = await db.get(SubmissionFile, uploaded["id"])
        assert Path(record.local_path).read_bytes() == CSV
    assert len(list(upload_dir.rglob("*.csv"))) == 1


@pytest.mark.asyncio
async def test_registration_validation_has_a_separate_endpoint(submission_ctx):
    client, _, _ = submission_ctx
    response = await client.post(
        "/api/events/1/validate-registration",
        data={"data": json.dumps({"full_name": "Participant", "college_email": "test@dau.ac.in"})},
    )
    assert response.status_code == 200, response.text
    assert response.json()["data"]["full_name"] == "Participant"


@pytest.mark.asyncio
async def test_optional_attachment_is_not_silently_discarded(submission_ctx):
    client, Session, _ = submission_ctx
    await optional_file(Session)
    response = await client.post(
        "/api/events/1/submit", data=multipart(), files={"2": ("submission.csv", CSV, "text/csv")},
    )
    assert response.status_code == 201, response.text
    assert len(response.json()["submission"]["uploaded_files"]) == 1


@pytest.mark.asyncio
async def test_missing_required_file_is_still_rejected(submission_ctx):
    client, _, upload_dir = submission_ctx
    response = await client.post("/api/events/1/submit", json={"responses": {"1": "https://example.test/notebook"}})
    assert response.status_code == 422
    assert response.json()["detail"] == 'The file field "Selected Submission File (.csv)" is required.'
    assert not list(upload_dir.rglob("*.csv"))


@pytest.mark.asyncio
async def test_text_only_submission_still_works_without_required_file(submission_ctx):
    client, Session, _ = submission_ctx
    await optional_file(Session)
    response = await client.post("/api/events/1/submit", json={"responses": {"1": "https://example.test/notebook"}})
    assert response.status_code == 201, response.text
    assert response.json()["submission"]["uploaded_files"] == []


@pytest.mark.asyncio
async def test_edit_preserves_then_replaces_uploaded_file(submission_ctx):
    client, Session, upload_dir = submission_ctx
    created = await client.post(
        "/api/events/1/submit", data=multipart(), files={"2": ("submission.csv", CSV, "text/csv")},
    )
    assert created.status_code == 201, created.text
    original = created.json()["submission"]["uploaded_files"][0]
    async with Session() as db:
        old_path = Path((await db.get(SubmissionFile, original["id"])).local_path)

    edited = await client.put("/api/events/1/submission", json={"responses": {"1": "https://example.test/updated"}})
    assert edited.status_code == 200, edited.text
    assert edited.json()["submission"]["uploaded_files"][0]["file_url"] == original["file_url"]
    assert old_path.read_bytes() == CSV

    replacement = b"id,prediction\n1,20.0\n"
    edited = await client.put(
        "/api/events/1/submission", data=multipart("updated.csv"),
        files={"2": ("updated.csv", replacement, "text/csv")},
    )
    assert edited.status_code == 200, edited.text
    uploaded = edited.json()["submission"]["uploaded_files"]
    assert len(uploaded) == 1
    assert uploaded[0]["original_name"] == "updated.csv"
    assert uploaded[0]["file_url"] != original["file_url"]
    assert not old_path.exists()
    paths = list(upload_dir.rglob("*.csv"))
    assert len(paths) == 1 and paths[0].read_bytes() == replacement


@pytest.mark.asyncio
@pytest.mark.parametrize("filename,content,mime,status", [
    ("submission.csv", b"x" * 1025, "text/csv", 413),
    ("submission.html", b"<html><script>alert(1)</script></html>", "text/html", 415),
])
async def test_invalid_attachments_are_rejected(submission_ctx, filename, content, mime, status):
    client, _, upload_dir = submission_ctx
    response = await client.post(
        "/api/events/1/submit", data=multipart(filename), files={"2": (filename, content, mime)},
    )
    assert response.status_code == status, response.text
    assert not [path for path in upload_dir.rglob("*") if path.is_file()]
