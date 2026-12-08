"""
admin_api/showcase.py
---------------------
Past events and club achievements, for the admin console. Standard endpoints (see crud.py):

  /api/admin/past-events    ?category= &has_winners=true|false &has_image=true|false
                            sort=order|title|participants|created   + /reorder (sort_order)
  /api/admin/achievements   ?category=   sort=created|title|student
"""

from collections import Counter
from datetime import datetime
from typing import List, Literal, Optional

from fastapi import Query
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from achievements.models import ClubAchievement
from past_events.models import PastEvent

from .crud import check_url, clean, crud_router


def _filled(col):
    return [col.is_not(None), col != ""]


def _empty(col):
    return [or_(col.is_(None), col == "")]


def _category(v: Optional[str]) -> Optional[str]:
    v = clean(v)
    return " ".join(v.split()) if v else None


# ─── Past events ──────────────────────────────────────────────────────────────


class AdminPastEvent(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    date_label: Optional[str] = None
    image_url: Optional[str] = None
    speaker: Optional[str] = None
    participants: Optional[int] = None
    sort_order: Optional[int] = 0
    winners: Optional[str] = None
    winner_link: Optional[str] = None
    created_at: datetime


class PastEventFields(BaseModel):
    description: Optional[str] = Field(None, max_length=6000)
    category: Optional[str] = Field(None, max_length=60)
    date_label: Optional[str] = Field(None, max_length=80)
    image_url: Optional[str] = Field(None, max_length=1024)
    speaker: Optional[str] = Field(None, max_length=255)
    participants: Optional[int] = Field(None, ge=0, le=100000)
    sort_order: Optional[int] = Field(None, ge=-1000, le=100000)
    winners: Optional[str] = Field(None, max_length=2000)
    winner_link: Optional[str] = Field(None, max_length=1024)

    @field_validator("description", "date_label", "speaker", "winners")
    @classmethod
    def _text(cls, v):
        return clean(v)

    @field_validator("category")
    @classmethod
    def _cat(cls, v):
        v = _category(v)
        return v.lower() if v else v

    @field_validator("image_url")
    @classmethod
    def _image(cls, v):
        return check_url(v, "Image URL")

    @field_validator("winner_link")
    @classmethod
    def _wlink(cls, v):
        return check_url(v, "Results link")


class PastEventCreate(PastEventFields):
    title: str = Field(..., max_length=500)

    @field_validator("title")
    @classmethod
    def _title(cls, v):
        v = " ".join(v.split())
        if not v:
            raise ValueError("Title is required.")
        return v


class PastEventPatch(PastEventFields):
    title: Optional[str] = Field(None, max_length=500)

    @field_validator("title")
    @classmethod
    def _title(cls, v):
        if v is None:
            return v
        v = " ".join(v.split())
        if not v:
            raise ValueError("Title can't be blank.")
        return v


class PastEventsSummary(BaseModel):
    total: int
    participants: int
    with_winners: int
    without_image: int
    categories: List[dict]


def past_event_filters(
    category: Optional[str] = Query(None, max_length=60),
    has_winners: Optional[bool] = Query(None),
    has_image: Optional[bool] = Query(None),
) -> list:
    where = []
    if category:
        where.append(func.lower(PastEvent.category) == category.lower())
    if has_winners is not None:
        where += _filled(PastEvent.winners) if has_winners else _empty(PastEvent.winners)
    if has_image is not None:
        where += _filled(PastEvent.image_url) if has_image else _empty(PastEvent.image_url)
    return where


async def past_events_summary(db: AsyncSession) -> PastEventsSummary:
    rows = (await db.execute(select(PastEvent.category, PastEvent.participants, PastEvent.winners, PastEvent.image_url))).all()
    cats = Counter((c or "other").lower() for c, *_ in rows)
    return PastEventsSummary(
        total=len(rows),
        participants=sum(p or 0 for _, p, *_ in rows),
        with_winners=sum(bool(w) for *_, w, _ in rows),
        without_image=sum(not i for *_, i in rows),
        categories=[{"name": c, "count": n} for c, n in cats.most_common()],
    )


async def past_event_before_save(db: AsyncSession, row: PastEvent, data: dict) -> None:
    if row.id is None and data.get("sort_order") is None:
        data["sort_order"] = 0


past_events_router = crud_router(
    prefix="/api/admin/past-events", tag="Admin · Past events", model=PastEvent, noun="Past event",
    out=AdminPastEvent, create=PastEventCreate, patch=PastEventPatch,
    search=(PastEvent.title, PastEvent.description, PastEvent.speaker, PastEvent.winners, PastEvent.category),
    sorts={
        "order": PastEvent.sort_order, "title": func.lower(PastEvent.title),
        "participants": PastEvent.participants, "created": PastEvent.created_at,
    },
    # Same order as the public page: sort order, then newest first.
    default_order=(PastEvent.sort_order.asc(), PastEvent.created_at.desc()),
    filters=past_event_filters, summary=past_events_summary, summary_model=PastEventsSummary,
    order_column="sort_order", before_save=past_event_before_save,
)

# ─── Achievements ─────────────────────────────────────────────────────────────

ICONS = ("Award", "Trophy", "Medal", "Star")


class AdminAchievement(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: Optional[str] = None
    student: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    icon: Optional[str] = "Award"
    image_url: Optional[str] = None
    created_at: datetime


class AchievementFields(BaseModel):
    student: Optional[str] = Field(None, max_length=500)
    description: Optional[str] = Field(None, max_length=4000)
    category: Optional[str] = Field(None, max_length=80)
    icon: Optional[Literal["Award", "Trophy", "Medal", "Star"]] = None
    image_url: Optional[str] = Field(None, max_length=1024)

    @field_validator("student", "description")
    @classmethod
    def _text(cls, v):
        return clean(v)

    @field_validator("category")
    @classmethod
    def _cat(cls, v):
        return _category(v)

    @field_validator("image_url")
    @classmethod
    def _image(cls, v):
        return check_url(v, "Image URL")


class AchievementCreate(AchievementFields):
    title: str = Field(..., max_length=500)

    @field_validator("title")
    @classmethod
    def _title(cls, v):
        v = " ".join(v.split())
        if not v:
            raise ValueError("Title is required.")
        return v


class AchievementPatch(AchievementFields):
    title: Optional[str] = Field(None, max_length=500)

    @field_validator("title")
    @classmethod
    def _title(cls, v):
        if v is None:
            return v
        v = " ".join(v.split())
        if not v:
            raise ValueError("Title can't be blank.")
        return v


class AchievementsSummary(BaseModel):
    total: int
    with_image: int
    categories: List[dict]


def achievement_filters(category: Optional[str] = Query(None, max_length=80)) -> list:
    return [func.lower(ClubAchievement.category) == category.lower()] if category else []


async def achievements_summary(db: AsyncSession) -> AchievementsSummary:
    rows = (await db.execute(select(ClubAchievement.category, ClubAchievement.image_url))).all()
    cats = Counter(c for c, _ in rows if c)
    return AchievementsSummary(
        total=len(rows), with_image=sum(bool(i) for _, i in rows),
        categories=[{"name": c, "count": n} for c, n in cats.most_common()],
    )


async def achievement_before_save(db: AsyncSession, row: ClubAchievement, data: dict) -> None:
    if row.id is None and not data.get("icon"):
        data["icon"] = "Award"


achievements_router = crud_router(
    prefix="/api/admin/achievements", tag="Admin · Achievements", model=ClubAchievement, noun="Achievement",
    out=AdminAchievement, create=AchievementCreate, patch=AchievementPatch,
    search=(ClubAchievement.title, ClubAchievement.student, ClubAchievement.description, ClubAchievement.category),
    sorts={"created": ClubAchievement.created_at, "title": func.lower(ClubAchievement.title), "student": func.lower(ClubAchievement.student)},
    default_sort=(ClubAchievement.created_at, True),
    filters=achievement_filters, summary=achievements_summary, summary_model=AchievementsSummary,
    before_save=achievement_before_save,
)
