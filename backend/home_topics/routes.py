from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from db import async_session
from events.admin import require_admin
from home_topics.models import HomeTopic
from home_topics.schemas import HomeTopicCreate, HomeTopicResponse, HomeTopicUpdate

router = APIRouter(tags=["Homepage"])


async def get_db():
    async with async_session() as session:
        yield session


@router.get("/api/home-topics", response_model=List[HomeTopicResponse])
async def list_public_topics(session: AsyncSession = Depends(get_db)):
    result = await session.execute(
        select(HomeTopic).where(HomeTopic.is_active.is_(True)).order_by(HomeTopic.order_no, HomeTopic.id)
    )
    return list(result.scalars().all())


# Admin endpoints live in admin_api/home_topics.py (/api/admin/home-topics).
