"""
admin_api/forms.py
------------------
Registration forms in the admin console (Form Builder).

  GET    /api/admin/events/{id}/form-fields          the event's fields, in order ([] when it has no form yet)
  POST   /api/admin/events/{id}/form-fields          add one field
  POST   /api/admin/events/{id}/form-fields/bulk     add several, all or none: {"fields": [...]}
  POST   /api/admin/events/{id}/form-fields/reorder  {"ids": [...]}: every field, in the new order
  PATCH  /api/admin/form-fields/{field_id}           change the settings sent
  DELETE /api/admin/form-fields/{field_id}           delete a field

The form itself is created with its first field. Field rules (choice options, file limits,
unique labels) live in forms.schemas and forms.service.
"""

from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from db import get_db
from events.admin import require_admin
from events.models import ClubEvent
from forms.schemas import BulkFormFieldCreateRequest, FormFieldCreateRequest, FormFieldResponse, FormFieldUpdateRequest
from forms.service import add_field, add_fields_bulk, delete_field, get_form_for_event, reorder_fields, update_field

router = APIRouter(tags=["Admin · Form Builder"], dependencies=[Depends(require_admin)])


class FormFields(BaseModel):
    event_id: int
    fields: List[FormFieldResponse]


class Reorder(BaseModel):
    ids: List[int] = Field(..., max_length=500)


def _out(fields) -> List[FormFieldResponse]:
    return [FormFieldResponse.from_orm_field(f) for f in fields]


async def _event_or_404(db: AsyncSession, event_id: int) -> None:
    if await db.get(ClubEvent, event_id) is None:
        raise HTTPException(status_code=404, detail="Event not found.")


def _bad(exc: ValueError) -> HTTPException:
    msg = str(exc)
    return HTTPException(status_code=404 if "not found" in msg.lower() or "does not exist" in msg.lower() else 400, detail=msg)


@router.get("/api/admin/events/{event_id}/form-fields", response_model=FormFields)
async def list_fields(event_id: int, db: AsyncSession = Depends(get_db)):
    await _event_or_404(db, event_id)
    form = await get_form_for_event(db, event_id)
    return FormFields(event_id=event_id, fields=_out(form[1]) if form else [])


@router.post("/api/admin/events/{event_id}/form-fields", response_model=FormFieldResponse, status_code=status.HTTP_201_CREATED)
async def create_field(event_id: int, body: FormFieldCreateRequest, db: AsyncSession = Depends(get_db)):
    try:
        return FormFieldResponse.from_orm_field(await add_field(db, event_id, body))
    except ValueError as exc:
        raise _bad(exc)


@router.post("/api/admin/events/{event_id}/form-fields/bulk", response_model=List[FormFieldResponse], status_code=status.HTTP_201_CREATED)
async def create_fields(event_id: int, body: BulkFormFieldCreateRequest, db: AsyncSession = Depends(get_db)):
    try:
        return _out(await add_fields_bulk(db, event_id, body.fields))
    except ValueError as exc:
        raise _bad(exc)


@router.post("/api/admin/events/{event_id}/form-fields/reorder", response_model=List[FormFieldResponse])
async def reorder(event_id: int, body: Reorder, db: AsyncSession = Depends(get_db)):
    form = await get_form_for_event(db, event_id)
    if form is None:
        raise HTTPException(status_code=404, detail="This event has no form yet.")
    if sorted(body.ids) != sorted(f.id for f in form[1]):
        raise HTTPException(status_code=400, detail="Send every field of the form, each once.")
    return _out(await reorder_fields(db, form[0].id, body.ids))


@router.patch("/api/admin/form-fields/{field_id}", response_model=FormFieldResponse)
async def change_field(field_id: int, body: FormFieldUpdateRequest, db: AsyncSession = Depends(get_db)):
    try:
        return FormFieldResponse.from_orm_field(await update_field(db, field_id, body))
    except ValueError as exc:
        raise _bad(exc)


@router.delete("/api/admin/form-fields/{field_id}")
async def remove_field(field_id: int, db: AsyncSession = Depends(get_db)):
    if not await delete_field(db, field_id):
        raise HTTPException(status_code=404, detail="Field not found.")
    return {"deleted": field_id}
