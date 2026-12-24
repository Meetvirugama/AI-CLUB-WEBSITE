"""
submissions/routes.py
---------------------
Participant-facing endpoints for Event Final Submissions.

  GET    /api/events/{event_id}/submission-form   Public schema + status (is_open, deadline, instructions, fields)
  GET    /api/events/{event_id}/my-submission     Authenticated user's submission for this event (or null)
  POST   /api/events/{event_id}/submit            Authenticated + REGISTERED user submits final entry (JSON or multipart)
  PUT    /api/events/{event_id}/submission        Authenticated + REGISTERED user updates entry while open
  DELETE /api/events/{event_id}/submission        Authenticated user withdraws entry while open
"""

from __future__ import annotations

import json
import logging
import os
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Request, status
from starlette.datastructures import UploadFile
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from auth.middleware import get_current_user
from db import get_db
from events.models import ClubEvent
from forms.file_handler import save_upload, validate_upload
from forms.schemas import FormFieldResponse
from registrations.models import EventRegistration
from submissions.models import (
    EventSubmission,
    SubmissionField,
    SubmissionFile,
    SubmissionResponse,
    SubmissionTemplate,
)

logger = logging.getLogger(__name__)
router = APIRouter(tags=["Final Submissions"])


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _is_effectively_open(tmpl: SubmissionTemplate) -> bool:
    if not tmpl.is_open:
        return False
    if tmpl.deadline is not None:
        dl = tmpl.deadline if tmpl.deadline.tzinfo else tmpl.deadline.replace(tzinfo=timezone.utc)
        if _utcnow() > dl:
            return False
    return True


async def _get_template_and_fields(
    db: AsyncSession, event_id: int
) -> tuple[Optional[SubmissionTemplate], List[SubmissionField]]:
    res = await db.execute(
        select(SubmissionTemplate).where(SubmissionTemplate.event_id == event_id)
    )
    tmpl = res.scalars().first()
    if tmpl is None:
        return None, []
    f_res = await db.execute(
        select(SubmissionField)
        .where(SubmissionField.template_id == tmpl.id)
        .order_by(SubmissionField.order_no.asc(), SubmissionField.id.asc())
    )
    return tmpl, list(f_res.scalars().all())


def _serialize_field(f: SubmissionField) -> dict:
    opts = None
    if f.options_json:
        try:
            opts = json.loads(f.options_json)
        except Exception:
            opts = None
    return {
        "id": f.id,
        "template_id": f.template_id,
        "label": f.label,
        "field_type": f.field_type,
        "placeholder": f.placeholder,
        "required": f.required,
        "options": opts,
        "options_json": f.options_json,
        "order_no": f.order_no,
        "file_max_size_kb": f.file_max_size_kb,
        "file_allowed_types": f.file_allowed_types,
    }


async def _serialize_submission(
    db: AsyncSession, sub: EventSubmission, fields: List[SubmissionField]
) -> dict:
    field_map = {f.id: f for f in fields}

    resp_res = await db.execute(
        select(SubmissionResponse).where(SubmissionResponse.submission_id == sub.id)
    )
    responses = list(resp_res.scalars().all())

    files_res = await db.execute(
        select(SubmissionFile).where(SubmissionFile.submission_id == sub.id)
    )
    files = list(files_res.scalars().all())

    responses_flat: Dict[str, Any] = {}
    responses_by_field_id: Dict[int, Any] = {}
    for r in responses:
        f = field_map.get(r.field_id)
        val: Any = r.value
        if f and f.field_type == "checkbox" and isinstance(val, str):
            try:
                val = json.loads(val)
            except Exception:
                pass
        responses_by_field_id[r.field_id] = val
        label = f.label if f else f"Field {r.field_id}"
        responses_flat[label] = val

    uploaded_files = [
        {
            "id": uf.id,
            "field_id": uf.field_id,
            "field_label": field_map[uf.field_id].label if uf.field_id in field_map else f"Field {uf.field_id}",
            "file_url": uf.file_url,
            "original_name": uf.original_name,
            "uploaded_at": uf.uploaded_at.isoformat() if uf.uploaded_at else None,
        }
        for uf in files
    ]

    return {
        "id": sub.id,
        "event_id": sub.event_id,
        "user_id": sub.user_id,
        "registration_id": sub.registration_id,
        "team_name": sub.team_name,
        "submitted_at": sub.submitted_at.isoformat() if sub.submitted_at else None,
        "updated_at": sub.updated_at.isoformat() if sub.updated_at else None,
        "responses_flat": responses_flat,
        "responses_by_field_id": responses_by_field_id,
        "uploaded_files": uploaded_files,
    }


async def _parse_submission_request(
    request: Request,
) -> tuple[Dict[str, Any], Dict[str, UploadFile]]:
    content_type = request.headers.get("content-type", "")
    if "multipart/form-data" in content_type:
        try:
            form_data = await request.form()
        except Exception:
            raise HTTPException(status_code=400, detail="Could not read submitted form data.")
        raw_data_str = form_data.get("data", "{}")
        try:
            payload = json.loads(raw_data_str)
        except (json.JSONDecodeError, TypeError):
            raise HTTPException(status_code=400, detail="The 'data' form field must be valid JSON.")
        uploads: Dict[str, UploadFile] = {}
        for key, value in form_data.multi_items():
            if isinstance(value, UploadFile):
                uploads[key] = value
        return payload, uploads
    elif "application/json" in content_type or not content_type:
        try:
            payload = await request.json()
        except Exception:
            raise HTTPException(status_code=400, detail="Request body must be valid JSON.")
        return payload, {}
    else:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Content-Type must be application/json or multipart/form-data.",
        )


def _validate_responses(
    fields: List[SubmissionField],
    responses_in: Dict[str, Any],
    existing_file_field_ids: set[int],
    new_file_field_ids: set[int],
) -> None:
    for f in fields:
        key = str(f.id)
        val = responses_in.get(key)
        if f.required:
            if f.field_type == "file":
                if f.id not in new_file_field_ids and f.id not in existing_file_field_ids:
                    raise HTTPException(
                        status_code=422,
                        detail=f'The file field "{f.label}" is required.',
                    )
            elif f.field_type == "checkbox":
                if not isinstance(val, list) or len(val) == 0:
                    raise HTTPException(
                        status_code=422,
                        detail=f'Please select at least one option for "{f.label}".',
                    )
            else:
                if val is None or str(val).strip() == "":
                    raise HTTPException(
                        status_code=422,
                        detail=f'The field "{f.label}" is required.',
                    )


# ─── GET /api/events/{event_id}/submission-form ───────────────────────────────

@router.get("/api/events/{event_id}/submission-form")
async def get_submission_form(event_id: int, db: AsyncSession = Depends(get_db)):
    if await db.get(ClubEvent, event_id) is None:
        raise HTTPException(status_code=404, detail="Event not found.")
    tmpl, fields = await _get_template_and_fields(db, event_id)
    if tmpl is None:
        return {
            "event_id": event_id,
            "configured": False,
            "is_open": False,
            "effective_open": False,
            "title": "Final Submission",
            "instructions": None,
            "deadline": None,
            "fields": [],
        }
    return {
        "event_id": event_id,
        "configured": True,
        "is_open": tmpl.is_open,
        "effective_open": _is_effectively_open(tmpl),
        "title": tmpl.title or "Final Submission",
        "instructions": tmpl.instructions,
        "deadline": tmpl.deadline.isoformat() if tmpl.deadline else None,
        "fields": [_serialize_field(f) for f in fields],
    }


# ─── GET /api/events/{event_id}/my-submission ─────────────────────────────────

@router.get("/api/events/{event_id}/my-submission")
async def get_my_submission(
    event_id: int,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    sub_res = await db.execute(
        select(EventSubmission).where(
            EventSubmission.event_id == event_id,
            EventSubmission.user_id == current_user.id,
        )
    )
    sub = sub_res.scalars().first()
    if sub is None:
        return {"submission": None}
    _, fields = await _get_template_and_fields(db, event_id)
    return {"submission": await _serialize_submission(db, sub, fields)}


# ─── POST /api/events/{event_id}/submit ───────────────────────────────────────

@router.post("/api/events/{event_id}/submit", status_code=status.HTTP_201_CREATED)
async def create_submission(
    event_id: int,
    request: Request,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if await db.get(ClubEvent, event_id) is None:
        raise HTTPException(status_code=404, detail="Event not found.")

    # Must be registered for the event
    reg_res = await db.execute(
        select(EventRegistration).where(
            EventRegistration.event_id == event_id,
            EventRegistration.user_id == current_user.id,
        )
    )
    reg = reg_res.scalars().first()
    if reg is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only registered participants can submit a final entry for this event.",
        )

    tmpl, fields = await _get_template_and_fields(db, event_id)
    if tmpl is None or not _is_effectively_open(tmpl):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Final submissions are currently closed for this event.",
        )

    # Prevent duplicate submission
    dup_res = await db.execute(
        select(EventSubmission).where(
            EventSubmission.event_id == event_id,
            EventSubmission.user_id == current_user.id,
        )
    )
    if dup_res.scalars().first() is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already submitted for this event. Use Edit Submission to update it.",
        )

    payload, raw_uploads = await _parse_submission_request(request)
    responses_in: Dict[str, Any] = payload.get("responses") if isinstance(payload, dict) else {}
    if not isinstance(responses_in, dict):
        responses_in = {}

    file_fields = {str(f.id): f for f in fields if f.field_type == "file"}
    uploaded_meta: Dict[int, tuple[str, str, str]] = {}
    saved_paths: List[str] = []

    try:
        for fid_str, upload in raw_uploads.items():
            fcfg = file_fields.get(fid_str)
            if fcfg is None:
                continue
            max_kb = fcfg.file_max_size_kb or 10240
            mime_list = fcfg.file_allowed_types or ""
            file_bytes = await validate_upload(upload, max_kb, mime_list)
            public_url, local_path = await save_upload(
                file_bytes, upload.filename or "submission", sub_folder=f"sub{event_id}"
            )
            saved_paths.append(local_path)
            responses_in[fid_str] = public_url
            uploaded_meta[fcfg.id] = (public_url, upload.filename or "", local_path)

        _validate_responses(fields, responses_in, set(), set(uploaded_meta.keys()))

        sub = EventSubmission(
            event_id=event_id,
            user_id=current_user.id,
            registration_id=reg.id,
            team_name=reg.team_name,
        )
        db.add(sub)
        await db.flush()

        for f in fields:
            val = responses_in.get(str(f.id))
            if f.field_type == "checkbox" and isinstance(val, list):
                stored = json.dumps(val)
            elif val is None or val == "":
                stored = None
            else:
                stored = str(val)
            db.add(SubmissionResponse(submission_id=sub.id, field_id=f.id, value=stored))

        for fid, (url, orig_name, local_path) in uploaded_meta.items():
            db.add(
                SubmissionFile(
                    submission_id=sub.id,
                    field_id=fid,
                    file_url=url,
                    local_path=local_path,
                    original_name=orig_name,
                )
            )

        await db.commit()
        await db.refresh(sub)
    except HTTPException:
        await db.rollback()
        for p in saved_paths:
            if os.path.exists(p):
                try:
                    os.remove(p)
                except OSError:
                    pass
        raise
    except Exception as exc:
        await db.rollback()
        for p in saved_paths:
            if os.path.exists(p):
                try:
                    os.remove(p)
                except OSError:
                    pass
        logger.exception("Failed to save final submission: %s", exc)
        raise HTTPException(status_code=500, detail="Could not save your submission. Please try again.")

    return {
        "message": "Final submission received!",
        "submission": await _serialize_submission(db, sub, fields),
    }


# ─── PUT /api/events/{event_id}/submission ────────────────────────────────────

@router.put("/api/events/{event_id}/submission")
async def update_submission(
    event_id: int,
    request: Request,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    tmpl, fields = await _get_template_and_fields(db, event_id)
    if tmpl is None or not _is_effectively_open(tmpl):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Final submissions are closed and can no longer be edited.",
        )

    sub_res = await db.execute(
        select(EventSubmission).where(
            EventSubmission.event_id == event_id,
            EventSubmission.user_id == current_user.id,
        )
    )
    sub = sub_res.scalars().first()
    if sub is None:
        raise HTTPException(status_code=404, detail="You have not submitted for this event yet.")

    payload, raw_uploads = await _parse_submission_request(request)
    responses_in: Dict[str, Any] = payload.get("responses") if isinstance(payload, dict) else {}
    if not isinstance(responses_in, dict):
        responses_in = {}

    # Existing uploaded files so unchanged file fields remain valid
    existing_files_res = await db.execute(
        select(SubmissionFile).where(SubmissionFile.submission_id == sub.id)
    )
    existing_files = {uf.field_id: uf for uf in existing_files_res.scalars().all()}

    file_fields = {str(f.id): f for f in fields if f.field_type == "file"}
    new_uploads: Dict[int, tuple[str, str, str]] = {}
    saved_paths: List[str] = []
    old_paths_to_remove: List[str] = []

    try:
        for fid_str, upload in raw_uploads.items():
            fcfg = file_fields.get(fid_str)
            if fcfg is None:
                continue
            max_kb = fcfg.file_max_size_kb or 10240
            mime_list = fcfg.file_allowed_types or ""
            file_bytes = await validate_upload(upload, max_kb, mime_list)
            public_url, local_path = await save_upload(
                file_bytes, upload.filename or "submission", sub_folder=f"sub{event_id}"
            )
            saved_paths.append(local_path)
            responses_in[fid_str] = public_url
            new_uploads[fcfg.id] = (public_url, upload.filename or "", local_path)

        # Preserve existing file URLs for file fields not re-uploaded
        for fid, uf in existing_files.items():
            if fid not in new_uploads:
                responses_in[str(fid)] = uf.file_url

        _validate_responses(fields, responses_in, set(existing_files.keys()), set(new_uploads.keys()))

        # Replace responses
        await db.execute(
            delete(SubmissionResponse).where(SubmissionResponse.submission_id == sub.id)
        )
        for f in fields:
            val = responses_in.get(str(f.id))
            if f.field_type == "checkbox" and isinstance(val, list):
                stored = json.dumps(val)
            elif val is None or val == "":
                stored = None
            else:
                stored = str(val)
            db.add(SubmissionResponse(submission_id=sub.id, field_id=f.id, value=stored))

        # Replace only newly uploaded file records
        for fid, (url, orig_name, local_path) in new_uploads.items():
            if fid in existing_files:
                if existing_files[fid].local_path:
                    old_paths_to_remove.append(existing_files[fid].local_path)
                await db.delete(existing_files[fid])
            db.add(
                SubmissionFile(
                    submission_id=sub.id,
                    field_id=fid,
                    file_url=url,
                    local_path=local_path,
                    original_name=orig_name,
                )
            )

        sub.updated_at = _utcnow()
        await db.commit()
        await db.refresh(sub)
    except HTTPException:
        await db.rollback()
        for p in saved_paths:
            if os.path.exists(p):
                try:
                    os.remove(p)
                except OSError:
                    pass
        raise
    except Exception as exc:
        await db.rollback()
        for p in saved_paths:
            if os.path.exists(p):
                try:
                    os.remove(p)
                except OSError:
                    pass
        logger.exception("Failed to update final submission: %s", exc)
        raise HTTPException(status_code=500, detail="Could not update your submission. Please try again.")

    # Clean up replaced old files after commit succeeds
    for p in old_paths_to_remove:
        if os.path.exists(p):
            try:
                os.remove(p)
            except OSError:
                pass

    return {
        "message": "Submission updated successfully!",
        "submission": await _serialize_submission(db, sub, fields),
    }


# ─── DELETE /api/events/{event_id}/submission ─────────────────────────────────

@router.delete("/api/events/{event_id}/submission", status_code=status.HTTP_204_NO_CONTENT)
async def withdraw_submission(
    event_id: int,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    tmpl, _ = await _get_template_and_fields(db, event_id)
    if tmpl is None or not _is_effectively_open(tmpl):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Final submissions are closed and cannot be withdrawn.",
        )

    sub_res = await db.execute(
        select(EventSubmission).where(
            EventSubmission.event_id == event_id,
            EventSubmission.user_id == current_user.id,
        )
    )
    sub = sub_res.scalars().first()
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
