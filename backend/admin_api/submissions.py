"""
admin_api/submissions.py
------------------------
Admin console API for Final Submission Form Builder and Submissions Viewer.

Form Builder:
  GET    /api/admin/events/{event_id}/submission-form
  PATCH  /api/admin/events/{event_id}/submission-form
  POST   /api/admin/events/{event_id}/submission-form/fields
  POST   /api/admin/events/{event_id}/submission-form/fields/bulk
  POST   /api/admin/events/{event_id}/submission-form/fields/reorder
  PATCH  /api/admin/submission-fields/{field_id}
  DELETE /api/admin/submission-fields/{field_id}

Submissions Viewer & CSV Export:
  GET    /api/admin/submissions
  GET    /api/admin/submissions/summary
  GET    /api/admin/submissions/export
  GET    /api/admin/submissions/{submission_id}
  DELETE /api/admin/submissions/{submission_id}
"""

from __future__ import annotations

import csv
import io
import json
import os
import re
from datetime import date, datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from pydantic import BaseModel, Field
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from auth.models import User
from db import get_db
from events.admin import require_admin
from events.models import ClubEvent
from events.status import IST
from forms.schemas import (
    BulkFormFieldCreateRequest,
    FormFieldCreateRequest,
    FormFieldResponse,
    FormFieldUpdateRequest,
)
from submissions.models import (
    EventSubmission,
    SubmissionField,
    SubmissionFile,
    SubmissionResponse,
    SubmissionTemplate,
)

from .common import ListParams, Page, page_of

router = APIRouter(tags=["Admin · Final Submissions"], dependencies=[Depends(require_admin)])


# ─── Schemas ──────────────────────────────────────────────────────────────────

class SubmissionFormConfig(BaseModel):
    event_id: int
    is_open: bool = False
    title: str = "Final Submission"
    instructions: Optional[str] = None
    deadline: Optional[datetime] = None
    fields: List[FormFieldResponse] = []


class SubmissionFormPatch(BaseModel):
    is_open: Optional[bool] = None
    title: Optional[str] = Field(None, max_length=255)
    instructions: Optional[str] = None
    deadline: Optional[datetime] = None


class ReorderIds(BaseModel):
    ids: List[int] = Field(..., max_length=500)


class AdminSubmissionRow(BaseModel):
    id: int
    event_id: int
    event_title: str
    user_id: int
    user_name: str
    user_email: str
    team_name: Optional[str]
    submitted_at: datetime
    updated_at: datetime
    file_count: int


class DayCount(BaseModel):
    date: str
    count: int


class SubmissionsSummary(BaseModel):
    total: int
    last_7d: int
    teams: int
    by_day: List[DayCount]


class SubmissionFileDetail(BaseModel):
    id: int
    field_id: int
    field_label: str
    file_url: str
    original_name: Optional[str]
    uploaded_at: datetime


class AdminSubmissionDetail(BaseModel):
    id: int
    event_id: int
    event_title: str
    user_id: int
    user_name: str
    user_email: str
    team_name: Optional[str]
    submitted_at: datetime
    updated_at: datetime
    responses_flat: Dict[str, Any]
    uploaded_files: List[SubmissionFileDetail]


# ─── Helpers ──────────────────────────────────────────────────────────────────

async def _event_or_404(db: AsyncSession, event_id: int) -> ClubEvent:
    ev = await db.get(ClubEvent, event_id)
    if ev is None:
        raise HTTPException(status_code=404, detail="Event not found.")
    return ev


async def _get_or_create_template(db: AsyncSession, event_id: int) -> SubmissionTemplate:
    res = await db.execute(
        select(SubmissionTemplate).where(SubmissionTemplate.event_id == event_id)
    )
    tmpl = res.scalars().first()
    if tmpl is None:
        tmpl = SubmissionTemplate(event_id=event_id, is_open=False, title="Final Submission")
        db.add(tmpl)
        await db.flush()
    return tmpl


async def _list_template_fields(db: AsyncSession, template_id: int) -> List[SubmissionField]:
    res = await db.execute(
        select(SubmissionField)
        .where(SubmissionField.template_id == template_id)
        .order_by(SubmissionField.order_no.asc(), SubmissionField.id.asc())
    )
    return list(res.scalars().all())


def _out(fields: List[SubmissionField]) -> List[FormFieldResponse]:
    return [FormFieldResponse.from_orm_field(f) for f in fields]


def _csv_safe(val: Any) -> str:
    s = "" if val is None else str(val)
    if s and s[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + s
    return s


# ─── Form Builder Endpoints ───────────────────────────────────────────────────

@router.get("/api/admin/events/{event_id}/submission-form", response_model=SubmissionFormConfig)
async def get_submission_form_admin(event_id: int, db: AsyncSession = Depends(get_db)):
    await _event_or_404(db, event_id)
    res = await db.execute(
        select(SubmissionTemplate).where(SubmissionTemplate.event_id == event_id)
    )
    tmpl = res.scalars().first()
    if tmpl is None:
        return SubmissionFormConfig(event_id=event_id)
    fields = await _list_template_fields(db, tmpl.id)
    return SubmissionFormConfig(
        event_id=event_id,
        is_open=tmpl.is_open,
        title=tmpl.title or "Final Submission",
        instructions=tmpl.instructions,
        deadline=tmpl.deadline,
        fields=_out(fields),
    )


@router.patch("/api/admin/events/{event_id}/submission-form", response_model=SubmissionFormConfig)
async def update_submission_form_config(
    event_id: int, body: SubmissionFormPatch, db: AsyncSession = Depends(get_db)
):
    await _event_or_404(db, event_id)
    tmpl = await _get_or_create_template(db, event_id)
    data = body.model_dump(exclude_unset=True)
    if "is_open" in data and data["is_open"] is not None:
        tmpl.is_open = bool(data["is_open"])
    if "title" in data:
        tmpl.title = (data["title"] or "").strip() or "Final Submission"
    if "instructions" in data:
        tmpl.instructions = (data["instructions"] or "").strip() or None
    if "deadline" in data:
        tmpl.deadline = data["deadline"]
    await db.commit()
    await db.refresh(tmpl)
    fields = await _list_template_fields(db, tmpl.id)
    return SubmissionFormConfig(
        event_id=event_id,
        is_open=tmpl.is_open,
        title=tmpl.title or "Final Submission",
        instructions=tmpl.instructions,
        deadline=tmpl.deadline,
        fields=_out(fields),
    )


@router.post(
    "/api/admin/events/{event_id}/submission-form/fields",
    response_model=FormFieldResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_submission_field(
    event_id: int, body: FormFieldCreateRequest, db: AsyncSession = Depends(get_db)
):
    await _event_or_404(db, event_id)
    tmpl = await _get_or_create_template(db, event_id)
    existing = await _list_template_fields(db, tmpl.id)
    if any(f.label.strip().lower() == body.label.strip().lower() for f in existing):
        raise HTTPException(status_code=400, detail=f'A field named "{body.label}" already exists.')
    field = SubmissionField(
        template_id=tmpl.id,
        label=body.label.strip(),
        field_type=body.field_type,
        placeholder=body.placeholder,
        required=body.required,
        options_json=json.dumps(body.options) if body.options is not None else None,
        order_no=body.order_no,
        file_max_size_kb=body.file_max_size_kb,
        file_allowed_types=body.file_allowed_types,
    )
    db.add(field)
    await db.commit()
    await db.refresh(field)
    return FormFieldResponse.from_orm_field(field)


@router.post(
    "/api/admin/events/{event_id}/submission-form/fields/bulk",
    response_model=List[FormFieldResponse],
    status_code=status.HTTP_201_CREATED,
)
async def add_submission_fields_bulk(
    event_id: int, body: BulkFormFieldCreateRequest, db: AsyncSession = Depends(get_db)
):
    await _event_or_404(db, event_id)
    tmpl = await _get_or_create_template(db, event_id)
    existing = await _list_template_fields(db, tmpl.id)
    seen = {f.label.strip().lower() for f in existing}
    created: List[SubmissionField] = []
    for item in body.fields:
        key = item.label.strip().lower()
        if key in seen:
            raise HTTPException(status_code=400, detail=f'Duplicate field label "{item.label}".')
        seen.add(key)
        f = SubmissionField(
            template_id=tmpl.id,
            label=item.label.strip(),
            field_type=item.field_type,
            placeholder=item.placeholder,
            required=item.required,
            options_json=json.dumps(item.options) if item.options is not None else None,
            order_no=item.order_no,
            file_max_size_kb=item.file_max_size_kb,
            file_allowed_types=item.file_allowed_types,
        )
        db.add(f)
        created.append(f)
    await db.commit()
    for f in created:
        await db.refresh(f)
    return _out(created)


@router.post(
    "/api/admin/events/{event_id}/submission-form/fields/reorder",
    response_model=List[FormFieldResponse],
)
async def reorder_submission_fields(
    event_id: int, body: ReorderIds, db: AsyncSession = Depends(get_db)
):
    await _event_or_404(db, event_id)
    res = await db.execute(
        select(SubmissionTemplate).where(SubmissionTemplate.event_id == event_id)
    )
    tmpl = res.scalars().first()
    if tmpl is None:
        raise HTTPException(status_code=404, detail="This event has no submission form yet.")
    fields = await _list_template_fields(db, tmpl.id)
    if sorted(body.ids) != sorted(f.id for f in fields):
        raise HTTPException(status_code=400, detail="Send every field of the form, each once.")
    by_id = {f.id: f for f in fields}
    for idx, fid in enumerate(body.ids):
        by_id[fid].order_no = idx * 10
    await db.commit()
    return _out(await _list_template_fields(db, tmpl.id))


@router.patch("/api/admin/submission-fields/{field_id}", response_model=FormFieldResponse)
async def update_submission_field(
    field_id: int, body: FormFieldUpdateRequest, db: AsyncSession = Depends(get_db)
):
    field = await db.get(SubmissionField, field_id)
    if field is None:
        raise HTTPException(status_code=404, detail="Field not found.")
    data = body.model_dump(exclude_unset=True)
    if "label" in data and data["label"]:
        field.label = data["label"].strip()
    if "placeholder" in data:
        field.placeholder = data["placeholder"]
    if "required" in data and data["required"] is not None:
        field.required = bool(data["required"])
    if "options" in data:
        field.options_json = json.dumps(data["options"]) if data["options"] is not None else None
    if "order_no" in data and data["order_no"] is not None:
        field.order_no = int(data["order_no"])
    if "file_max_size_kb" in data:
        field.file_max_size_kb = data["file_max_size_kb"]
    if "file_allowed_types" in data:
        field.file_allowed_types = data["file_allowed_types"]
    await db.commit()
    await db.refresh(field)
    return FormFieldResponse.from_orm_field(field)


@router.delete("/api/admin/submission-fields/{field_id}")
async def delete_submission_field(field_id: int, db: AsyncSession = Depends(get_db)):
    field = await db.get(SubmissionField, field_id)
    if field is None:
        raise HTTPException(status_code=404, detail="Field not found.")
    await db.delete(field)
    await db.commit()
    return {"deleted": field_id}


# ─── Submissions List, Summary, Export & Detail ───────────────────────────────

@router.get("/api/admin/submissions", response_model=Page[AdminSubmissionRow])
async def list_submissions(
    params: ListParams = Depends(),
    event_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
):
    file_counts = (
        select(SubmissionFile.submission_id, func.count(SubmissionFile.id).label("fc"))
        .group_by(SubmissionFile.submission_id)
        .subquery()
    )
    stmt = (
        select(
            EventSubmission,
            ClubEvent.title,
            User.name,
            User.email,
            func.coalesce(file_counts.c.fc, 0),
        )
        .join(ClubEvent, ClubEvent.id == EventSubmission.event_id, isouter=True)
        .join(User, User.id == EventSubmission.user_id, isouter=True)
        .outerjoin(file_counts, file_counts.c.submission_id == EventSubmission.id)
    )
    if event_id is not None:
        stmt = stmt.where(EventSubmission.event_id == event_id)
    if like := params.like():
        stmt = stmt.where(
            or_(
                *(
                    c.ilike(like, escape="\\")
                    for c in (User.name, User.email, EventSubmission.team_name, ClubEvent.title)
                )
            )
        )

    sorts = {
        "submitted": EventSubmission.submitted_at,
        "name": func.lower(User.name),
        "event": func.lower(ClubEvent.title),
    }
    col = sorts.get(params.sort or "submitted", EventSubmission.submitted_at)
    desc = params.order == "desc" if params.sort else True
    stmt = stmt.order_by(col.desc() if desc else col.asc(), EventSubmission.id.desc())

    total = int(await db.scalar(select(func.count()).select_from(stmt.order_by(None).subquery())) or 0)
    rows = (
        await db.execute(stmt.limit(params.page_size).offset((params.page - 1) * params.page_size))
    ).all()

    items = [
        AdminSubmissionRow(
            id=s.id,
            event_id=s.event_id,
            event_title=title or f"Event #{s.event_id}",
            user_id=s.user_id,
            user_name=name or "Unknown",
            user_email=email or "",
            team_name=s.team_name or None,
            submitted_at=s.submitted_at,
            updated_at=s.updated_at,
            file_count=int(fc),
        )
        for s, title, name, email, fc in rows
    ]
    return page_of(items, total, params)


@router.get("/api/admin/submissions/summary", response_model=SubmissionsSummary)
async def submissions_summary(event_id: Optional[int] = None, db: AsyncSession = Depends(get_db)):
    where = [EventSubmission.event_id == event_id] if event_id is not None else []
    rows = (
        await db.execute(
            select(EventSubmission.submitted_at, EventSubmission.team_name).where(*where)
        )
    ).all()

    now = datetime.now(timezone.utc)
    today = now.astimezone(IST).date()
    start = today - timedelta(days=13)
    per_day: Dict[date, int] = {}
    last_7d = 0
    for at, _ in rows:
        at = at if at.tzinfo else at.replace(tzinfo=timezone.utc)
        if at >= now - timedelta(days=7):
            last_7d += 1
        d = at.astimezone(IST).date()
        if d >= start:
            per_day[d] = per_day.get(d, 0) + 1
    teams = sum(bool(t) for _, t in rows)
    return SubmissionsSummary(
        total=len(rows),
        last_7d=last_7d,
        teams=teams,
        by_day=[
            DayCount(date=str(start + timedelta(days=i)), count=per_day.get(start + timedelta(days=i), 0))
            for i in range(14)
        ],
    )


@router.get("/api/admin/submissions/export")
async def export_submissions_csv(event_id: int, db: AsyncSession = Depends(get_db)):
    ev = await _event_or_404(db, event_id)

    tmpl_res = await db.execute(
        select(SubmissionTemplate).where(SubmissionTemplate.event_id == event_id)
    )
    tmpl = tmpl_res.scalars().first()
    fields = await _list_template_fields(db, tmpl.id) if tmpl else []

    subs_res = await db.execute(
        select(EventSubmission, User.name, User.email)
        .join(User, User.id == EventSubmission.user_id, isouter=True)
        .where(EventSubmission.event_id == event_id)
        .order_by(EventSubmission.submitted_at.desc())
    )
    subs = subs_res.all()

    sub_ids = [s.id for s, _, _ in subs]
    resp_map: Dict[int, Dict[int, str]] = {}
    if sub_ids:
        r_res = await db.execute(
            select(SubmissionResponse).where(SubmissionResponse.submission_id.in_(sub_ids))
        )
        for r in r_res.scalars().all():
            resp_map.setdefault(r.submission_id, {})[r.field_id] = r.value or ""

    buf = io.StringIO()
    writer = csv.writer(buf)
    header = ["Submission ID", "Name", "Email", "Team Name", "Submitted At (IST)"] + [
        f.label for f in fields
    ]
    writer.writerow(header)

    for s, uname, uemail in subs:
        at = s.submitted_at if s.submitted_at.tzinfo else s.submitted_at.replace(tzinfo=timezone.utc)
        at_str = at.astimezone(IST).strftime("%Y-%m-%d %H:%M:%S")
        answers = resp_map.get(s.id, {})
        row = [
            s.id,
            _csv_safe(uname or "Unknown"),
            _csv_safe(uemail or ""),
            _csv_safe(s.team_name or ""),
            at_str,
        ]
        for f in fields:
            raw_val = answers.get(f.id, "")
            if f.field_type == "checkbox" and raw_val:
                try:
                    parsed = json.loads(raw_val)
                    if isinstance(parsed, list):
                        raw_val = ", ".join(str(x) for x in parsed)
                except Exception:
                    pass
            row.append(_csv_safe(raw_val))
        writer.writerow(row)

    safe_name = re.sub(r"[^\w\-.]", "_", ev.title or "event")[:60]
    return Response(
        content=buf.getvalue().encode("utf-8-sig"),
        media_type="text/csv",
        headers={
            "Content-Disposition": f'attachment; filename="{safe_name}_submissions.csv"',
            "Cache-Control": "no-store",
        },
    )


@router.get("/api/admin/submissions/{submission_id}", response_model=AdminSubmissionDetail)
async def get_submission_detail(submission_id: int, db: AsyncSession = Depends(get_db)):
    sub = await db.get(EventSubmission, submission_id)
    if sub is None:
        raise HTTPException(status_code=404, detail="Submission not found.")
    ev = await db.get(ClubEvent, sub.event_id)
    user = await db.get(User, sub.user_id)

    tmpl_res = await db.execute(
        select(SubmissionTemplate).where(SubmissionTemplate.event_id == sub.event_id)
    )
    tmpl = tmpl_res.scalars().first()
    fields = await _list_template_fields(db, tmpl.id) if tmpl else []
    field_map = {f.id: f for f in fields}

    resp_res = await db.execute(
        select(SubmissionResponse).where(SubmissionResponse.submission_id == sub.id)
    )
    responses_flat: Dict[str, Any] = {}
    for r in resp_res.scalars().all():
        f = field_map.get(r.field_id)
        val: Any = r.value
        if f and f.field_type == "checkbox" and isinstance(val, str):
            try:
                val = json.loads(val)
            except Exception:
                pass
        responses_flat[f.label if f else f"Field {r.field_id}"] = val

    files_res = await db.execute(
        select(SubmissionFile).where(SubmissionFile.submission_id == sub.id)
    )
    uploaded_files = [
        SubmissionFileDetail(
            id=uf.id,
            field_id=uf.field_id,
            field_label=field_map[uf.field_id].label if uf.field_id in field_map else f"Field {uf.field_id}",
            file_url=uf.file_url,
            original_name=uf.original_name,
            uploaded_at=uf.uploaded_at,
        )
        for uf in files_res.scalars().all()
    ]

    return AdminSubmissionDetail(
        id=sub.id,
        event_id=sub.event_id,
        event_title=(ev.title if ev else None) or f"Event #{sub.event_id}",
        user_id=sub.user_id,
        user_name=(user.name if user else None) or "Unknown",
        user_email=(user.email if user else None) or "",
        team_name=sub.team_name,
        submitted_at=sub.submitted_at,
        updated_at=sub.updated_at,
        responses_flat=responses_flat,
        uploaded_files=uploaded_files,
    )


@router.delete("/api/admin/submissions/{submission_id}")
async def delete_submission_admin(submission_id: int, db: AsyncSession = Depends(get_db)):
    sub = await db.get(EventSubmission, submission_id)
    if sub is None:
        raise HTTPException(status_code=404, detail="Submission not found.")
    files_res = await db.execute(
        select(SubmissionFile).where(SubmissionFile.submission_id == sub.id)
    )
    file_paths = [uf.local_path for uf in files_res.scalars().all() if uf.local_path]
    await db.delete(sub)
    await db.commit()
    for p in file_paths:
        if os.path.exists(p):
            try:
                os.remove(p)
            except OSError:
                pass
    return {"deleted": submission_id}
