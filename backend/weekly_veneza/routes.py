from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete
from sqlalchemy.orm import selectinload
from typing import List

from db import get_db
from .models import WeeklyVenezaWeek, WeeklyVenezaResource, UserWeeklyVenezaProgress
from .schemas import (
    WeeklyVenezaWeekResponse, WeeklyVenezaWeekCreate, WeeklyVenezaWeekUpdate,
    WeeklyVenezaResourceResponse, WeeklyVenezaResourceCreate, WeeklyVenezaResourceUpdate
)
from auth.middleware import get_current_user
from events.admin import require_admin

router = APIRouter(tags=["Weekly Veneza"])

@router.get("/api/weekly-veneza", response_model=List[WeeklyVenezaWeekResponse])
async def list_weekly_veneza(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(WeeklyVenezaWeek)
        .options(selectinload(WeeklyVenezaWeek.resources))
        .order_by(WeeklyVenezaWeek.week_number.asc(), WeeklyVenezaWeek.order_no.asc())
    )
    return result.scalars().all()

@router.get("/api/weekly-veneza/progress", response_model=List[int])
async def get_progress(
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    result = await db.execute(
        select(UserWeeklyVenezaProgress.resource_id)
        .where(UserWeeklyVenezaProgress.user_id == current_user.id)
    )
    return result.scalars().all()

@router.post("/api/weekly-veneza/{resource_id}/toggle", response_model=dict)
async def toggle_progress(
    resource_id: int,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    resource = await db.get(WeeklyVenezaResource, resource_id)
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
        
    existing = await db.execute(
        select(UserWeeklyVenezaProgress)
        .where(
            UserWeeklyVenezaProgress.user_id == current_user.id,
            UserWeeklyVenezaProgress.resource_id == resource_id
        )
    )
    progress_entry = existing.scalar_one_or_none()
    
    if progress_entry:
        await db.delete(progress_entry)
        await db.commit()
        return {"status": "uncompleted"}
    else:
        new_progress = UserWeeklyVenezaProgress(
            user_id=current_user.id,
            resource_id=resource_id
        )
        db.add(new_progress)
        await db.commit()
        return {"status": "completed"}

@router.post("/api/weekly-veneza/reset", response_model=dict)
async def reset_progress(
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    await db.execute(
        delete(UserWeeklyVenezaProgress).where(UserWeeklyVenezaProgress.user_id == current_user.id)
    )
    await db.commit()
    return {"status": "success", "message": "Weekly Veneza progress reset successfully"}

# ── Admin Weekly Veneza Week & Resource CRUD ────────────────────────


# Admin writes live in admin_api/veneza.py (/api/admin/weekly-veneza/...).
