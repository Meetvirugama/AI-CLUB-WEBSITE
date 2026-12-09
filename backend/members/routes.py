import re
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Optional

from db import get_db
from .models import ClubMember
from .schemas import ClubMemberResponse

router = APIRouter(prefix="/api/members", tags=["Members"])


# ── Public: list all members ──────────────────────────────────────────────────

@router.get("", response_model=List[ClubMemberResponse])
async def list_members(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ClubMember).order_by(ClubMember.order_no.asc())
    )
    return result.scalars().all()


# ── Admin CRUD ────────────────────────────────────────────────────────────────

def normalize_student_email(v: Optional[str]) -> Optional[str]:
    """A DAU student email, lower case. A bare student ID becomes <id>@dau.ac.in; blank clears it."""
    v = (v or "").strip().lower()
    if not v:
        return None
    if re.fullmatch(r"\d{6,12}", v):
        return f"{v}@dau.ac.in"
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[a-z]{2,}", v):
        raise ValueError("Enter a student email such as 202301234@dau.ac.in, or the student ID.")
    return v
