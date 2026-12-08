import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession
from db import async_session
from achievements.models import ClubAchievement
from achievements.schemas import AchievementCreate, AchievementUpdate, AchievementResponse
from events.admin import require_admin

router = APIRouter(tags=["Achievements"])
logger = logging.getLogger(__name__)

async def get_db():
    async with async_session() as session:
        yield session

@router.get("/api/achievements", response_model=List[AchievementResponse])
async def get_achievements(session: AsyncSession = Depends(get_db)):
    result = await session.execute(
        select(ClubAchievement).order_by(desc(ClubAchievement.created_at))
    )
    return list(result.scalars().all())


# Admin writes live in admin_api/showcase.py (/api/admin/achievements).
