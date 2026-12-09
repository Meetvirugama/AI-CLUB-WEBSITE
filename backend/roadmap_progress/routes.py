"""
roadmap_progress/routes.py
--------------------------
  GET  /api/roadmap/progress          the signed-in user's ticked task keys
  PUT  /api/roadmap/progress          replace them (the tracker sends its whole state)

The admin view of everyone's progress is admin_api/roadmap.py.
"""

import json
import re
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.ext.asyncio import AsyncSession

from auth.middleware import get_current_user
from db import get_db

from .models import UserRoadmapProgress

router = APIRouter(tags=["Roadmap progress"])

MAX_KEYS = 5000
KEY_RE = re.compile(r"^[\w.-]{1,40}__[\w.-]{1,40}$")


class ProgressBody(BaseModel):
    done: List[str] = Field(default_factory=list, max_length=MAX_KEYS)

    @field_validator("done")
    @classmethod
    def valid_keys(cls, v: List[str]) -> List[str]:
        return sorted({k for k in v if KEY_RE.match(k)})


class ProgressOut(BaseModel):
    done: List[str]
    updated_at: Optional[datetime] = None


def _load(raw: Optional[str]) -> List[str]:
    try:
        v = json.loads(raw or "[]")
        return [k for k in v if isinstance(k, str)]
    except ValueError:
        return []


@router.get("/api/roadmap/progress", response_model=ProgressOut)
async def my_progress(user=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    row = await db.get(UserRoadmapProgress, user.id)
    return ProgressOut(done=_load(row.done) if row else [], updated_at=row.updated_at if row else None)


@router.put("/api/roadmap/progress", response_model=ProgressOut)
async def save_progress(body: ProgressBody, user=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    row = await db.get(UserRoadmapProgress, user.id)
    if row is None:
        row = UserRoadmapProgress(user_id=user.id)
        db.add(row)
    row.done = json.dumps(body.done)
    row.updated_at = datetime.now(timezone.utc)
    await db.commit()
    return ProgressOut(done=body.done, updated_at=row.updated_at)
