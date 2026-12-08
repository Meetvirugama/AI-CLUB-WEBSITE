from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from db import get_db
from .models import PastEvent
from .schemas import PastEventResponse, PastEventCreate, PastEventUpdate
from events.admin import require_admin

router = APIRouter(tags=["Past Events"])

@router.get("/api/past-events", response_model=List[PastEventResponse])
async def list_past_events(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(PastEvent).order_by(PastEvent.sort_order.asc(), PastEvent.created_at.desc())
    )
    return result.scalars().all()


# Admin writes live in admin_api/showcase.py (/api/admin/past-events).
