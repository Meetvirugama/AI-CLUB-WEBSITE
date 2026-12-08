from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete
from typing import List

from db import get_db
from .models import ClubResource, UserResourceProgress
from .schemas import ClubResourceResponse, ResourceCreate, ResourceUpdate
from auth.middleware import get_current_user
from events.admin import require_admin

router = APIRouter(tags=["Resources"])

@router.get("/api/resources", response_model=List[ClubResourceResponse])
async def list_resources(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ClubResource).order_by(ClubResource.order_no.asc())
    )
    return result.scalars().all()

@router.get("/api/resources/progress", response_model=List[int])
async def get_progress(
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get list of completed resource IDs for the current user."""
    result = await db.execute(
        select(UserResourceProgress.resource_id)
        .where(UserResourceProgress.user_id == current_user.id)
    )
    return result.scalars().all()

@router.post("/api/resources/{resource_id}/toggle", response_model=dict)
async def toggle_progress(
    resource_id: int,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Toggle completion status for a resource."""
    resource = await db.get(ClubResource, resource_id)
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
        
    existing = await db.execute(
        select(UserResourceProgress)
        .where(
            UserResourceProgress.user_id == current_user.id,
            UserResourceProgress.resource_id == resource_id
        )
    )
    progress_entry = existing.scalar_one_or_none()
    
    if progress_entry:
        await db.delete(progress_entry)
        await db.commit()
        return {"status": "uncompleted"}
    else:
        new_progress = UserResourceProgress(
            user_id=current_user.id,
            resource_id=resource_id
        )
        db.add(new_progress)
        await db.commit()
        return {"status": "completed"}

@router.post("/api/resources/reset", response_model=dict)
async def reset_progress(
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Reset all progress for the current user."""
    await db.execute(
        delete(UserResourceProgress).where(UserResourceProgress.user_id == current_user.id)
    )
    await db.commit()
    return {"status": "success", "message": "All progress reset successfully"}


# Admin writes live in admin_api/news_resources.py (/api/admin/resources).
