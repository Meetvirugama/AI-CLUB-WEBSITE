from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime
from db import Base

def _utcnow() -> datetime:
    return datetime.now(timezone.utc)

class ClubMember(Base):
    __tablename__ = "club_members"

    id          = Column(Integer, primary_key=True, index=True)
    name        = Column(String(255), nullable=True)
    role        = Column(String(100), nullable=True)  # 'Convenor' | 'Core Member' | 'Extended Core Member' | 'Member'
    photo       = Column(String(500), nullable=True)
    description = Column(Text, nullable=True)
    github      = Column(String(255), nullable=True)
    linkedin    = Column(String(255), nullable=True)
    # Profile details from the member profile form (Dec 2026). Lists are JSON arrays of strings.
    year         = Column(String(20), nullable=True)   # e.g. "2nd Year"
    joined_year  = Column(String(10), nullable=True)   # year they joined the club
    skills       = Column(Text, nullable=True)
    interests    = Column(Text, nullable=True)
    achievements = Column(Text, nullable=True)         # free text, one item per line
    exploring    = Column(Text, nullable=True)         # areas they want to explore
    portfolio    = Column(String(500), nullable=True)
    # The member's sign-in account (users.id), linked by an admin so their roadmap progress shows
    # under their club role. Admin-only: never returned by the public members API.
    user_id      = Column(Integer, nullable=True, index=True)
    # The member's DAU student email (<student id>@dau.ac.in), used to find their sign-in account
    # for roadmap progress. Admin-only: never returned by the public members API.
    student_email = Column(String(255), nullable=True, index=True)
    order_no    = Column(Integer, default=0, nullable=False, index=True)
    created_at  = Column(DateTime(timezone=True), default=_utcnow, nullable=False)

    def __repr__(self) -> str:
        return f"<ClubMember id={self.id} name={self.name!r} role={self.role!r}>"


