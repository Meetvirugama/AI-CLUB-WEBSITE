"""
admin_api/home_topics.py
------------------------
The topics in the homepage strip, for the admin console. Standard endpoints (see crud.py):

  /api/admin/home-topics   ?shown=true|false   sort=order|label|created   + /reorder

Only shown topics appear on the site, in this order. With none shown, the site falls back to
its built-in list.
"""

from datetime import datetime
from typing import Optional

from fastapi import Query
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from home_topics.models import HomeTopic

from .crud import crud_router


class AdminHomeTopic(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    label: str
    order_no: int
    is_active: bool
    created_at: datetime


def _label(v: Optional[str], required: bool) -> Optional[str]:
    if v is None:
        return v
    v = " ".join(v.split())
    if not v:
        raise ValueError("Label is required." if required else "Label can't be blank.")
    return v


class TopicCreate(BaseModel):
    label: str = Field(..., max_length=120)
    is_active: bool = True
    order_no: Optional[int] = Field(None, ge=0, le=100000)

    @field_validator("label")
    @classmethod
    def _l(cls, v):
        return _label(v, True)


class TopicPatch(BaseModel):
    label: Optional[str] = Field(None, max_length=120)
    is_active: Optional[bool] = None
    order_no: Optional[int] = Field(None, ge=0, le=100000)

    @field_validator("label")
    @classmethod
    def _l(cls, v):
        return _label(v, False)


class TopicsSummary(BaseModel):
    total: int
    shown: int


def topic_filters(shown: Optional[bool] = Query(None)) -> list:
    return [] if shown is None else [HomeTopic.is_active.is_(shown)]


async def topics_summary(db: AsyncSession) -> TopicsSummary:
    total = await db.scalar(select(func.count(HomeTopic.id)))
    shown = await db.scalar(select(func.count(HomeTopic.id)).where(HomeTopic.is_active.is_(True)))
    return TopicsSummary(total=int(total or 0), shown=int(shown or 0))


async def topic_before_save(db: AsyncSession, row: HomeTopic, data: dict) -> None:
    for k in ("label", "is_active"):  # can't be cleared
        if k in data and data[k] is None:
            data.pop(k)
    if row.id is None and data.get("order_no") is None:
        last = await db.scalar(select(func.max(HomeTopic.order_no)))
        data["order_no"] = (last + 1) if last is not None else 0


router = crud_router(
    prefix="/api/admin/home-topics", tag="Admin · Homepage strip", model=HomeTopic, noun="Topic",
    out=AdminHomeTopic, create=TopicCreate, patch=TopicPatch,
    search=(HomeTopic.label,),
    sorts={"order": HomeTopic.order_no, "label": func.lower(HomeTopic.label), "created": HomeTopic.created_at},
    default_order=(HomeTopic.order_no.asc(), HomeTopic.id.asc()),
    filters=topic_filters, summary=topics_summary, summary_model=TopicsSummary,
    order_column="order_no", before_save=topic_before_save,
)
