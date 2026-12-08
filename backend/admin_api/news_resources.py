"""
admin_api/news_resources.py
---------------------------
News items and learning resources, for the admin console. Standard endpoints (see crud.py):

  /api/admin/news        ?has_image=true|false   sort=created|title
  /api/admin/resources   ?type= &group=          sort=order|title|type|group   + /reorder
"""

from collections import Counter
from datetime import datetime, timedelta, timezone
import re
from typing import List, Optional

from fastapi import Query
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from news.models import ClubNews
from resources.models import ClubResource

from .crud import check_url, clean, crud_router

# ─── News ─────────────────────────────────────────────────────────────────────


class AdminNews(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: Optional[str] = None
    description: Optional[str] = None
    link: Optional[str] = None
    sources: Optional[str] = None
    image_url: Optional[str] = None
    created_at: datetime


class NewsFields(BaseModel):
    description: Optional[str] = Field(None, max_length=4000)
    link: Optional[str] = Field(None, max_length=1024)
    sources: Optional[str] = Field(None, max_length=1024)
    image_url: Optional[str] = Field(None, max_length=1024)

    @field_validator("description", "sources")
    @classmethod
    def _text(cls, v):
        return clean(v)

    @field_validator("link")
    @classmethod
    def _link(cls, v):
        return check_url(v, "Link")

    @field_validator("image_url")
    @classmethod
    def _image(cls, v):
        return check_url(v, "Image URL")


class NewsCreate(NewsFields):
    title: str = Field(..., max_length=255)

    @field_validator("title")
    @classmethod
    def _title(cls, v):
        v = " ".join(v.split())
        if not v:
            raise ValueError("Title is required.")
        return v


class NewsPatch(NewsFields):
    title: Optional[str] = Field(None, max_length=255)

    @field_validator("title")
    @classmethod
    def _title(cls, v):
        if v is None:
            return v
        v = " ".join(v.split())
        if not v:
            raise ValueError("Title can't be blank.")
        return v


class NewsSummary(BaseModel):
    total: int
    added_30d: int
    with_image: int
    with_link: int


def news_filters(has_image: Optional[bool] = Query(None)) -> list:
    if has_image is True:
        return [ClubNews.image_url.is_not(None), ClubNews.image_url != ""]
    if has_image is False:
        return [or_(ClubNews.image_url.is_(None), ClubNews.image_url == "")]
    return []


async def news_summary(db: AsyncSession) -> NewsSummary:
    items = (await db.execute(select(ClubNews.created_at, ClubNews.image_url, ClubNews.link))).all()
    month_ago = datetime.now(timezone.utc) - timedelta(days=30)
    recent = 0
    for at, *_ in items:
        at = at if at.tzinfo else at.replace(tzinfo=timezone.utc)
        recent += at >= month_ago
    return NewsSummary(
        total=len(items), added_30d=recent,
        with_image=sum(bool(i) for _, i, _ in items), with_link=sum(bool(link) for *_, link in items),
    )


news_router = crud_router(
    prefix="/api/admin/news", tag="Admin · News", model=ClubNews, noun="News item",
    out=AdminNews, create=NewsCreate, patch=NewsPatch,
    search=(ClubNews.title, ClubNews.description, ClubNews.sources, ClubNews.link),
    sorts={"created": ClubNews.created_at, "title": func.lower(ClubNews.title)},
    default_sort=(ClubNews.created_at, True),
    filters=news_filters, summary=news_summary, summary_model=NewsSummary,
)

# ─── Resources ────────────────────────────────────────────────────────────────

# Types are free text on the site (VIDEO, COURSE, PAPERS, TOOLS, …); kept as one short upper-case word.
TYPE_RE = re.compile(r"^[A-Z][A-Z0-9 &-]{1,19}$")


class AdminResource(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    description: str
    resource_type: str
    url: str
    group_name: str
    order_no: int


def _resource_type(v):
    if v is None:
        return v
    v = " ".join(str(v).split()).upper()
    if not TYPE_RE.match(v):
        raise ValueError("Type must be a short word, like VIDEO or COURSE.")
    return v


class ResourceCreate(BaseModel):
    title: str = Field(..., max_length=255)
    description: str = Field("", max_length=4000)
    resource_type: str = "VIDEO"
    url: str = Field(..., max_length=500)
    group_name: str = Field(..., max_length=100)
    order_no: Optional[int] = Field(None, ge=0, le=100000)

    @field_validator("resource_type", mode="before")
    @classmethod
    def _type(cls, v):
        return _resource_type(v)

    @field_validator("title", "group_name")
    @classmethod
    def _required(cls, v, info):
        v = " ".join(v.split())
        if not v:
            raise ValueError("Title is required." if info.field_name == "title" else "Group is required.")
        return v

    @field_validator("description")
    @classmethod
    def _desc(cls, v):
        return (v or "").strip()

    @field_validator("url")
    @classmethod
    def _url(cls, v):
        v = check_url(v, "Link")
        if not v:
            raise ValueError("Link is required.")
        return v


class ResourcePatch(BaseModel):
    title: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = Field(None, max_length=4000)
    resource_type: Optional[str] = None
    url: Optional[str] = Field(None, max_length=500)
    group_name: Optional[str] = Field(None, max_length=100)
    order_no: Optional[int] = Field(None, ge=0, le=100000)

    @field_validator("resource_type", mode="before")
    @classmethod
    def _type(cls, v):
        return _resource_type(v)

    @field_validator("title", "group_name")
    @classmethod
    def _required(cls, v, info):
        if v is None:
            return v
        v = " ".join(v.split())
        if not v:
            raise ValueError("Title can't be blank." if info.field_name == "title" else "Group can't be blank.")
        return v

    @field_validator("description")
    @classmethod
    def _desc(cls, v):
        return None if v is None else v.strip()

    @field_validator("url")
    @classmethod
    def _url(cls, v):
        if v is None:
            return v
        v = check_url(v, "Link")
        if not v:
            raise ValueError("Link can't be blank.")
        return v


class ResourcesSummary(BaseModel):
    total: int
    by_type: dict
    groups: List[dict]


def resource_filters(type: Optional[str] = Query(None, max_length=20), group: Optional[str] = Query(None, max_length=100)) -> list:
    where = []
    if type:
        where.append(ClubResource.resource_type == type.upper())
    if group:
        where.append(ClubResource.group_name == group)
    return where


async def resources_summary(db: AsyncSession) -> ResourcesSummary:
    rows = (await db.execute(select(ClubResource.resource_type, ClubResource.group_name, ClubResource.order_no))).all()
    groups: dict = {}
    for _, g, order in rows:
        first = groups.setdefault(g, [order, 0])
        first[0] = min(first[0], order)
        first[1] += 1
    return ResourcesSummary(
        total=len(rows),
        by_type=dict(Counter(t for t, *_ in rows)),
        groups=[{"name": g, "count": n} for g, (_, n) in sorted(groups.items(), key=lambda kv: (kv[1][0], kv[0]))],
    )


async def resource_before_save(db: AsyncSession, row: ClubResource, data: dict) -> None:
    # New resources go to the end of their group.
    if row.id is None and data.get("order_no") is None:
        last = await db.scalar(select(func.max(ClubResource.order_no)))
        data["order_no"] = (last or 0) + 1


resources_router = crud_router(
    prefix="/api/admin/resources", tag="Admin · Resources", model=ClubResource, noun="Resource",
    out=AdminResource, create=ResourceCreate, patch=ResourcePatch,
    search=(ClubResource.title, ClubResource.description, ClubResource.group_name, ClubResource.url),
    sorts={
        "order": ClubResource.order_no, "title": func.lower(ClubResource.title),
        "type": ClubResource.resource_type, "group": func.lower(ClubResource.group_name),
    },
    default_sort=(ClubResource.order_no, False),
    filters=resource_filters, summary=resources_summary, summary_model=ResourcesSummary,
    order_column="order_no", before_save=resource_before_save,
)
