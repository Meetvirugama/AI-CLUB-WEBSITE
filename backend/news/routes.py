import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from db import async_session
from news.models import ClubNews
from news.schemas import NewsCreate, NewsUpdate, NewsResponse
from events.admin import require_admin

router = APIRouter(tags=["News"])
logger = logging.getLogger(__name__)

async def get_db():
    async with async_session() as session:
        yield session

@router.get("/api/news", response_model=List[NewsResponse])
async def get_news(session: AsyncSession = Depends(get_db)):
    result = await session.execute(
        select(ClubNews).order_by(desc(ClubNews.created_at))
    )
    return list(result.scalars().all())

# Admin writes live in admin_api/news_resources.py (/api/admin/news).
