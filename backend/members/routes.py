import re
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Optional
from pydantic import BaseModel, field_validator

from db import get_db
from .models import ClubMember
from .schemas import ClubMemberResponse, ClubMemberAdminResponse
from events.admin import require_admin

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


@router.get("/admin", response_model=List[ClubMemberAdminResponse])
async def list_members_admin(admin=Depends(require_admin), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(ClubMember).order_by(ClubMember.order_no.asc()))
    return result.scalars().all()


class MemberCreate(BaseModel):
    student_email: Optional[str] = None
    name: str
    role: str = "Member"
    photo: Optional[str] = None
    description: Optional[str] = None
    github: Optional[str] = None
    linkedin: Optional[str] = None
    year: Optional[str] = None
    joined_year: Optional[str] = None
    skills: Optional[str] = None
    interests: Optional[str] = None
    achievements: Optional[str] = None
    exploring: Optional[str] = None
    portfolio: Optional[str] = None
    order_no: int = 0

    @field_validator("student_email")
    @classmethod
    def _student_email(cls, v: Optional[str]) -> Optional[str]:
        return normalize_student_email(v)


class MemberUpdate(BaseModel):
    student_email: Optional[str] = None
    name: Optional[str] = None
    role: Optional[str] = None
    photo: Optional[str] = None
    description: Optional[str] = None
    github: Optional[str] = None
    linkedin: Optional[str] = None
    year: Optional[str] = None
    joined_year: Optional[str] = None
    skills: Optional[str] = None
    interests: Optional[str] = None
    achievements: Optional[str] = None
    exploring: Optional[str] = None
    portfolio: Optional[str] = None
    order_no: Optional[int] = None

    @field_validator("student_email")
    @classmethod
    def _student_email(cls, v: Optional[str]) -> Optional[str]:
        return normalize_student_email(v)


@router.post("/admin", response_model=ClubMemberAdminResponse, status_code=status.HTTP_201_CREATED)
async def create_member(
    body: MemberCreate,
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    member = ClubMember(**body.model_dump())
    db.add(member)
    await db.commit()
    await db.refresh(member)
    return member


@router.put("/admin/{member_id}", response_model=ClubMemberAdminResponse)
async def update_member(
    member_id: int,
    body: MemberUpdate,
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(ClubMember).where(ClubMember.id == member_id))
    member = result.scalar_one_or_none()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(member, field, value)
    await db.commit()
    await db.refresh(member)
    return member


@router.delete("/admin/{member_id}", status_code=status.HTTP_200_OK)
async def delete_member(
    member_id: int,
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(ClubMember).where(ClubMember.id == member_id))
    member = result.scalar_one_or_none()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    await db.delete(member)
    await db.commit()
    return {"message": f"Member id={member_id} deleted successfully"}

