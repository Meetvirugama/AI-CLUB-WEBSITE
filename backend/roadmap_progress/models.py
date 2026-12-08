"""
roadmap_progress/models.py
--------------------------
LearnPath roadmap progress for signed-in users. The tracker keeps progress in the browser; a
signed-in visitor's ticked tasks are also saved here, so admins can follow how members and the
core team are getting on.

user_roadmap_progress
  user_id     INTEGER PRIMARY KEY → users.id
  done        TEXT       — JSON array of ticked task keys ("<dayId>__<taskId>")
  updated_at  TIMESTAMPTZ
"""

from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, Integer, Text

from db import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class UserRoadmapProgress(Base):
    __tablename__ = "user_roadmap_progress"

    user_id    = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    done       = Column(Text, nullable=False, default="[]")
    updated_at = Column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    def __repr__(self) -> str:  # pragma: no cover
        return f"<UserRoadmapProgress user_id={self.user_id}>"
