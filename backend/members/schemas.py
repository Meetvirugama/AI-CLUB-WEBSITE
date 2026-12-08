from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ClubMemberResponse(BaseModel):
    id: int
    name: str
    role: str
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
    order_no: int
    created_at: datetime

    class Config:
        from_attributes = True


class ClubMemberAdminResponse(ClubMemberResponse):
    """What admins see: the public profile plus the private student email."""
    student_email: Optional[str] = None
