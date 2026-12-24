"""
forms/routes.py
---------------
FastAPI router for the Dynamic Event Form Builder.

The admin form builder is in admin_api/forms.py.

Public endpoints
────────────────
  GET    /api/events/{event_id}/form-schema               Returns the form schema for a
                                                          public-facing registration form
                                                          (no admin auth required)

Form submission endpoint (authenticated user required)
──────────────────────────────────────────────────────
  POST   /api/events/{event_id}/validate-registration     Validate a filled registration form.
                                                          Validates against the dynamic
                                                          schema. Handles file uploads
                                                          via multipart/form-data.

Error codes
───────────
  400 — validation error
  401 — not authenticated
  403 — not super-admin
  404 — event or field not found
  409 — duplicate label within same form
  413 — file too large
  415 — file type not allowed
  500 — unexpected server error
"""

from __future__ import annotations

import json
import logging
from typing import List

from fastapi import (
    APIRouter, Depends, HTTPException,
    Request, UploadFile, status,
)
from sqlalchemy.ext.asyncio import AsyncSession

from db import async_session
from auth.middleware import get_current_user
from forms.file_handler import save_upload, validate_upload
from forms.schemas import (
    FormFieldResponse,
    FormTemplateResponse,
    build_submission_validator,
    _field_key,
)
from forms.service import (
    get_form_for_event,
)

logger = logging.getLogger(__name__)
router = APIRouter(tags=["Form Builder"])


# ─── Dependency: yield a DB session ──────────────────────────────────────────

async def get_db():
    async with async_session() as session:
        yield session


# ─── Helper ──────────────────────────────────────────────────────────────────

def _field_responses(fields: list) -> List[FormFieldResponse]:
    return [FormFieldResponse.from_orm_field(f) for f in fields]


async def _resolve_form_or_404(session: AsyncSession, event_id: int):
    """Return (template, fields) or raise 404."""
    result = await get_form_for_event(session, event_id)
    if result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No form template found for event id={event_id}.",
        )
    return result


# ─────────────────────────────────────────────────────────────────────────────
# PUBLIC: GET /api/events/{event_id}/form-schema
# ─────────────────────────────────────────────────────────────────────────────

@router.get(
    "/api/events/{event_id}/form-schema",
    response_model=FormTemplateResponse,
    status_code=status.HTTP_200_OK,
    summary="Get public registration form schema",
    description=(
        "Returns the ordered list of form fields for an event. "
        "Use this to dynamically render the registration form on the frontend."
    ),
)
async def get_form_schema_public(
    event_id: int,
    db: AsyncSession = Depends(get_db),
):
    result = await get_form_for_event(db, event_id)
    if result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No registration form has been configured for event id={event_id}.",
        )
    template, fields = result
    return FormTemplateResponse(
        template_id=template.id,
        event_id=template.event_id,
        fields=_field_responses(fields),
    )


# ─────────────────────────────────────────────────────────────────────────────
# PUBLIC (AUTHENTICATED): POST /api/events/{event_id}/validate-registration
# ─────────────────────────────────────────────────────────────────────────────

@router.post(
    "/api/events/{event_id}/validate-registration",
    status_code=status.HTTP_200_OK,
    summary="Validate a registration form",
    description=(
        "Authenticated users validate a filled registration form for an event. "
        "The submission is validated against the event's dynamic schema. "
        "File fields must be sent as multipart/form-data parts. "
        "All other fields are sent as JSON in the `data` form field."
    ),
)
async def submit_form(
    event_id: int,
    request: Request,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Registration form validation handler. The /submit path belongs to final submissions.

    Flow
    ────
    1. Load the form template + fields for the event.
    2. Parse multipart/form-data: extract the `data` JSON blob and any files.
    3. Build a Pydantic validator dynamically from the form fields.
    4. Validate the submitted data against the dynamic schema.
    5. For each file field: run size/MIME validation, save to disk, replace
       the value with the returned URL string.
    6. Return the validated, normalised submission payload.

    Note: This endpoint returns the validated data. In a full system you
    would persist this in a `form_submissions` table (outside this task scope).
    """
    # ── Step 1: Load form template ────────────────────────────────────────────
    result = await get_form_for_event(db, event_id)
    if result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No registration form found for event id={event_id}.",
        )
    template, fields = result

    # ── Step 2: Parse multipart form data ─────────────────────────────────────
    try:
        form_data = await request.form()
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Request must be multipart/form-data.",
        )

    # Extract the JSON data blob
    raw_data_str = form_data.get("data", "{}")
    try:
        submitted: dict = json.loads(raw_data_str)
    except (json.JSONDecodeError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The 'data' form field must be valid JSON.",
        )

    # Extract uploaded files keyed by field label slug
    uploaded_files: dict[str, UploadFile] = {}
    for key, value in form_data.multi_items():
        if isinstance(value, UploadFile):
            uploaded_files[key] = value

    # ── Step 3: Build dynamic validator ──────────────────────────────────────
    file_fields = {_field_key(f.label): f for f in fields if f.field_type == "file"}

    # For file fields, substitute the filename string into submitted data
    for label_key, upload_file in uploaded_files.items():
        if label_key in file_fields:
            submitted[label_key] = upload_file.filename  # placeholder for validation

    DynamicModel = build_submission_validator(fields)

    # ── Step 4: Validate ──────────────────────────────────────────────────────
    try:
        validated = DynamicModel(**submitted)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"message": "Form validation failed.", "errors": str(exc)},
        )

    # ── Step 5: Handle file uploads ───────────────────────────────────────────
    final_data = validated.model_dump()

    for label_key, upload_file in uploaded_files.items():
        if label_key not in file_fields:
            continue
        field_config = file_fields[label_key]
        max_kb    = field_config.file_max_size_kb or 5120
        mime_list = field_config.file_allowed_types or "application/octet-stream"

        file_bytes = await validate_upload(upload_file, max_kb, mime_list)
        public_url, _ = await save_upload(
            file_bytes,
            upload_file.filename or "upload",
            sub_folder=str(event_id),
        )
        final_data[label_key] = public_url

    # ── Step 6: Return validated data ────────────────────────────────────────
    return {
        "status":   "success",
        "message":  "Form submitted successfully.",
        "event_id": event_id,
        "user_id":  current_user.id,
        "data":     final_data,
    }
