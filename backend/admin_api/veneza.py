"""
admin_api/veneza.py
-------------------
Weekly Veneza (one week of learning resources at a time), for the admin console.

  GET    /api/admin/weekly-veneza/summary                 header strip
  GET    /api/admin/weekly-veneza/weeks                   every week with its resource and learner counts
  POST   /api/admin/weekly-veneza/weeks                   create
  PATCH  /api/admin/weekly-veneza/weeks/{id}              update (PUT accepted)
  DELETE /api/admin/weekly-veneza/weeks/{id}              delete, with its resources and everyone's progress
  POST   /api/admin/weekly-veneza/weeks/{id}/make-current makes this the live week

  GET    /api/admin/weekly-veneza/weeks/{id}/resources    the week's resources, with how many finished each
  POST   /api/admin/weekly-veneza/resources               create (week_id in the body)
  PATCH  /api/admin/weekly-veneza/resources/{id}          update (PUT accepted)
  DELETE /api/admin/weekly-veneza/resources/{id}          delete
  POST   /api/admin/weekly-veneza/resources/reorder       { "ids": [...] } order within a week

One week is live at a time. Week status follows it: the live week is "current", lower week
numbers are "past", higher ones "upcoming". The public page reads both.
"""

import re
from datetime import datetime, timedelta, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from db import get_db
from events.admin import require_admin
from weekly_veneza.models import UserWeeklyVenezaProgress, WeeklyVenezaResource, WeeklyVenezaWeek

from .crud import Reorder, check_url, clean
from .news_resources import _resource_type

router = APIRouter(prefix="/api/admin/weekly-veneza", tags=["Admin · Weekly Veneza"], dependencies=[Depends(require_admin)])

DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2})?)?")


def _target_date(v: Optional[str]) -> Optional[str]:
    v = clean(v)
    if v is None:
        return None
    if not DATE_RE.match(v):
        raise ValueError("Use a date like 2026-12-20.")
    try:
        datetime.fromisoformat(v[:10])
    except ValueError:
        raise ValueError("That date doesn't exist.") from None
    return v


def _title(v: Optional[str], required: bool) -> Optional[str]:
    if v is None:
        return v
    v = " ".join(v.split())
    if not v:
        raise ValueError("Title is required." if required else "Title can't be blank.")
    return v


# ─── Schemas ──────────────────────────────────────────────────────────────────


class AdminWeek(BaseModel):
    id: int
    week_number: int
    title: str
    description: Optional[str] = None
    target_date: Optional[str] = None
    is_current: bool
    status: str
    resource_count: int
    total_minutes: int
    learners: int            # people who finished at least one resource of the week
    finished: int            # people who finished every resource of the week


class WeekFields(BaseModel):
    description: Optional[str] = Field(None, max_length=4000)
    target_date: Optional[str] = Field(None, max_length=40)
    is_current: Optional[bool] = None

    @field_validator("description")
    @classmethod
    def _desc(cls, v):
        return clean(v)

    @field_validator("target_date")
    @classmethod
    def _date(cls, v):
        return _target_date(v)


class WeekCreate(WeekFields):
    week_number: int = Field(..., ge=0, le=1000)
    title: str = Field(..., max_length=255)

    @field_validator("title")
    @classmethod
    def _t(cls, v):
        return _title(v, True)


class WeekPatch(WeekFields):
    week_number: Optional[int] = Field(None, ge=0, le=1000)
    title: Optional[str] = Field(None, max_length=255)

    @field_validator("title")
    @classmethod
    def _t(cls, v):
        return _title(v, False)


class AdminVenezaResource(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    week_id: int
    title: str
    description: str
    resource_type: str
    url: str
    est_minutes: int
    order_no: int
    completions: int = 0


class ResourceFields(BaseModel):
    description: Optional[str] = Field(None, max_length=4000)
    resource_type: Optional[str] = None
    url: Optional[str] = Field(None, max_length=500)
    est_minutes: Optional[int] = Field(None, ge=1, le=6000)

    @field_validator("description")
    @classmethod
    def _desc(cls, v):
        return None if v is None else v.strip()

    @field_validator("resource_type", mode="before")
    @classmethod
    def _type(cls, v):
        return _resource_type(v)

    @field_validator("url")
    @classmethod
    def _url(cls, v):
        if v is None:
            return v
        v = check_url(v, "Link")
        if not v:
            raise ValueError("Link is required.")
        return v


class ResourceCreate(ResourceFields):
    week_id: int
    title: str = Field(..., max_length=255)
    url: str = Field(..., max_length=500)

    @field_validator("title")
    @classmethod
    def _t(cls, v):
        return _title(v, True)


class ResourcePatch(ResourceFields):
    week_id: Optional[int] = None
    title: Optional[str] = Field(None, max_length=255)

    @field_validator("title")
    @classmethod
    def _t(cls, v):
        return _title(v, False)


class VenezaSummary(BaseModel):
    weeks: int
    current: Optional[dict]          # { id, week_number, title, target_date }
    resources: int
    learners: int                    # people with any progress
    completions_7d: int


# ─── Helpers ──────────────────────────────────────────────────────────────────


async def _sync_status(db: AsyncSession) -> None:
    """Keeps every week's status in step with which week is live."""
    weeks = (await db.execute(select(WeeklyVenezaWeek))).scalars().all()
    current = next((w for w in weeks if w.is_current), None)
    for w in weeks:
        if current is None:
            w.status = "upcoming"
        elif w.id == current.id:
            w.status = "current"
        else:
            w.status = "past" if w.week_number < current.week_number else "upcoming"


async def _make_current(db: AsyncSession, week: WeeklyVenezaWeek) -> None:
    for w in (await db.execute(select(WeeklyVenezaWeek).where(WeeklyVenezaWeek.is_current.is_(True)))).scalars():
        w.is_current = False
    week.is_current = True


async def _weeks_out(db: AsyncSession, weeks: List[WeeklyVenezaWeek]) -> List[AdminWeek]:
    ids = [w.id for w in weeks]
    if not ids:
        return []
    res_rows = (await db.execute(
        select(WeeklyVenezaResource.week_id, func.count(), func.coalesce(func.sum(WeeklyVenezaResource.est_minutes), 0))
        .where(WeeklyVenezaResource.week_id.in_(ids)).group_by(WeeklyVenezaResource.week_id)
    )).all()
    res = {w: (int(n), int(m)) for w, n, m in res_rows}
    # Per week and person, how many of the week's resources they finished.
    done_rows = (await db.execute(
        select(WeeklyVenezaResource.week_id, UserWeeklyVenezaProgress.user_id, func.count())
        .join(WeeklyVenezaResource, WeeklyVenezaResource.id == UserWeeklyVenezaProgress.resource_id)
        .where(WeeklyVenezaResource.week_id.in_(ids))
        .group_by(WeeklyVenezaResource.week_id, UserWeeklyVenezaProgress.user_id)
    )).all()
    learners: dict = {}
    finished: dict = {}
    for week_id, _, n in done_rows:
        learners[week_id] = learners.get(week_id, 0) + 1
        if n >= res.get(week_id, (0, 0))[0] > 0:
            finished[week_id] = finished.get(week_id, 0) + 1
    return [
        AdminWeek(
            id=w.id, week_number=w.week_number, title=w.title, description=w.description, target_date=w.target_date,
            is_current=bool(w.is_current), status=w.status or "upcoming",
            resource_count=res.get(w.id, (0, 0))[0], total_minutes=res.get(w.id, (0, 0))[1],
            learners=learners.get(w.id, 0), finished=finished.get(w.id, 0),
        )
        for w in weeks
    ]


async def _get_week(db: AsyncSession, week_id: int) -> WeeklyVenezaWeek:
    w = await db.get(WeeklyVenezaWeek, week_id)
    if w is None:
        raise HTTPException(status_code=404, detail="Week not found.")
    return w


async def _get_resource(db: AsyncSession, res_id: int) -> WeeklyVenezaResource:
    r = await db.get(WeeklyVenezaResource, res_id)
    if r is None:
        raise HTTPException(status_code=404, detail="Resource not found.")
    return r


async def _resource_out(db: AsyncSession, r: WeeklyVenezaResource) -> AdminVenezaResource:
    n = await db.scalar(select(func.count()).select_from(UserWeeklyVenezaProgress).where(UserWeeklyVenezaProgress.resource_id == r.id))
    out = AdminVenezaResource.model_validate(r, from_attributes=True)
    out.completions = int(n or 0)
    return out


async def _check_week_number(db: AsyncSession, number: int, exclude_id: Optional[int] = None) -> None:
    stmt = select(WeeklyVenezaWeek.id).where(WeeklyVenezaWeek.week_number == number)
    if exclude_id is not None:
        stmt = stmt.where(WeeklyVenezaWeek.id != exclude_id)
    if await db.scalar(stmt.limit(1)):
        raise HTTPException(status_code=409, detail=f"Week {number} already exists.")


# ─── Summary and weeks ────────────────────────────────────────────────────────


@router.get("/summary", response_model=VenezaSummary)
async def summary(db: AsyncSession = Depends(get_db)):
    current = (await db.execute(select(WeeklyVenezaWeek).where(WeeklyVenezaWeek.is_current.is_(True)).limit(1))).scalar_one_or_none()
    week_ago = datetime.now(timezone.utc) - timedelta(days=7)
    return VenezaSummary(
        weeks=int(await db.scalar(select(func.count(WeeklyVenezaWeek.id))) or 0),
        current={"id": current.id, "week_number": current.week_number, "title": current.title, "target_date": current.target_date} if current else None,
        resources=int(await db.scalar(select(func.count(WeeklyVenezaResource.id))) or 0),
        learners=int(await db.scalar(select(func.count(func.distinct(UserWeeklyVenezaProgress.user_id)))) or 0),
        completions_7d=int(await db.scalar(select(func.count(UserWeeklyVenezaProgress.id)).where(UserWeeklyVenezaProgress.completed_at >= week_ago)) or 0),
    )


@router.get("/weeks", response_model=List[AdminWeek])
async def list_weeks(db: AsyncSession = Depends(get_db)):
    weeks = (await db.execute(select(WeeklyVenezaWeek).order_by(WeeklyVenezaWeek.week_number.desc(), WeeklyVenezaWeek.id.desc()))).scalars().all()
    return await _weeks_out(db, list(weeks))


@router.post("/weeks", response_model=AdminWeek, status_code=status.HTTP_201_CREATED)
async def create_week(body: WeekCreate, db: AsyncSession = Depends(get_db)):
    await _check_week_number(db, body.week_number)
    week = WeeklyVenezaWeek(week_number=body.week_number, title=body.title, description=body.description,
                            target_date=body.target_date, is_current=False, order_no=body.week_number)
    db.add(week)
    await db.flush()
    if body.is_current:
        await _make_current(db, week)
    await _sync_status(db)
    await db.commit()
    await db.refresh(week)
    return (await _weeks_out(db, [week]))[0]


async def update_week(week_id: int, body: WeekPatch, db: AsyncSession = Depends(get_db)):
    week = await _get_week(db, week_id)
    data = body.model_dump(exclude_unset=True)
    if data.get("week_number") is not None:
        await _check_week_number(db, data["week_number"], week.id)
    make_current = data.pop("is_current", None)
    for k, v in data.items():
        if k in ("week_number", "title") and v is None:
            continue
        setattr(week, k, v)
    if "week_number" in data and data["week_number"] is not None:
        week.order_no = data["week_number"]
    if make_current is True:
        await _make_current(db, week)
    elif make_current is False:
        week.is_current = False
    await _sync_status(db)
    await db.commit()
    await db.refresh(week)
    return (await _weeks_out(db, [week]))[0]


router.patch("/weeks/{week_id}", response_model=AdminWeek)(update_week)
router.put("/weeks/{week_id}", response_model=AdminWeek, include_in_schema=False)(update_week)


@router.post("/weeks/{week_id}/make-current", response_model=AdminWeek)
async def make_current(week_id: int, db: AsyncSession = Depends(get_db)):
    week = await _get_week(db, week_id)
    await _make_current(db, week)
    await _sync_status(db)
    await db.commit()
    await db.refresh(week)
    return (await _weeks_out(db, [week]))[0]


@router.delete("/weeks/{week_id}")
async def delete_week(week_id: int, db: AsyncSession = Depends(get_db)):
    week = await _get_week(db, week_id)
    res_ids = (await db.execute(select(WeeklyVenezaResource.id).where(WeeklyVenezaResource.week_id == week.id))).scalars().all()
    if res_ids:
        await db.execute(delete(UserWeeklyVenezaProgress).where(UserWeeklyVenezaProgress.resource_id.in_(res_ids)))
        await db.execute(delete(WeeklyVenezaResource).where(WeeklyVenezaResource.id.in_(res_ids)))
    # A bulk delete: the ORM cascade would lazy-load the resources, which async sessions can't do.
    await db.execute(delete(WeeklyVenezaWeek).where(WeeklyVenezaWeek.id == week.id))
    db.expunge(week)
    await _sync_status(db)
    await db.commit()
    return {"deleted": week_id}


# ─── Resources ────────────────────────────────────────────────────────────────


@router.get("/weeks/{week_id}/resources", response_model=List[AdminVenezaResource])
async def week_resources(week_id: int, db: AsyncSession = Depends(get_db)):
    await _get_week(db, week_id)
    rows = (await db.execute(
        select(WeeklyVenezaResource).where(WeeklyVenezaResource.week_id == week_id)
        .order_by(WeeklyVenezaResource.order_no.asc(), WeeklyVenezaResource.id.asc())
    )).scalars().all()
    counts = dict((await db.execute(
        select(UserWeeklyVenezaProgress.resource_id, func.count())
        .where(UserWeeklyVenezaProgress.resource_id.in_([r.id for r in rows] or [0]))
        .group_by(UserWeeklyVenezaProgress.resource_id)
    )).all())
    out = []
    for r in rows:
        o = AdminVenezaResource.model_validate(r, from_attributes=True)
        o.completions = int(counts.get(r.id, 0))
        out.append(o)
    return out


@router.post("/resources/reorder")
async def reorder_resources(body: Reorder, db: AsyncSession = Depends(get_db)):
    rows = {r.id: r for r in (await db.execute(select(WeeklyVenezaResource).where(WeeklyVenezaResource.id.in_(body.ids)))).scalars()}
    missing = [i for i in body.ids if i not in rows]
    if missing:
        raise HTTPException(status_code=404, detail=f"Resource {missing[0]} not found.")
    if len({r.week_id for r in rows.values()}) > 1:
        raise HTTPException(status_code=422, detail="Reorder one week's resources at a time.")
    for n, rid in enumerate(body.ids):
        rows[rid].order_no = n
    await db.commit()
    return {"reordered": len(body.ids)}


@router.post("/resources", response_model=AdminVenezaResource, status_code=status.HTTP_201_CREATED)
async def create_resource(body: ResourceCreate, db: AsyncSession = Depends(get_db)):
    await _get_week(db, body.week_id)
    last = await db.scalar(select(func.max(WeeklyVenezaResource.order_no)).where(WeeklyVenezaResource.week_id == body.week_id))
    r = WeeklyVenezaResource(
        week_id=body.week_id, title=body.title, description=body.description or "",
        resource_type=body.resource_type or "VIDEO", url=body.url, est_minutes=body.est_minutes or 45,
        order_no=(last + 1) if last is not None else 0,
    )
    db.add(r)
    await db.commit()
    await db.refresh(r)
    return await _resource_out(db, r)


async def update_resource(res_id: int, body: ResourcePatch, db: AsyncSession = Depends(get_db)):
    r = await _get_resource(db, res_id)
    data = body.model_dump(exclude_unset=True)
    if data.get("week_id") is not None and data["week_id"] != r.week_id:
        await _get_week(db, data["week_id"])
    for k, v in data.items():
        if v is None and k in ("week_id", "title", "url", "resource_type", "est_minutes", "description"):
            continue
        setattr(r, k, v)
    await db.commit()
    await db.refresh(r)
    return await _resource_out(db, r)


router.patch("/resources/{res_id}", response_model=AdminVenezaResource)(update_resource)
router.put("/resources/{res_id}", response_model=AdminVenezaResource, include_in_schema=False)(update_resource)


@router.delete("/resources/{res_id}")
async def delete_resource(res_id: int, db: AsyncSession = Depends(get_db)):
    r = await _get_resource(db, res_id)
    await db.execute(delete(UserWeeklyVenezaProgress).where(UserWeeklyVenezaProgress.resource_id == r.id))
    await db.delete(r)
    await db.commit()
    return {"deleted": res_id}
