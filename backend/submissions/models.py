"""
submissions/models.py
---------------------
ORM models for Event Final Submission Forms and Participant Submissions.

Five tables (all auto-created via Base.metadata.create_all on startup):
  submission_templates  — One per event. Holds open/closed flag, deadline, instructions.
  submission_fields     — Configurable custom fields belonging to a submission template.
  event_submissions     — One final submission per registered user × event.
  submission_responses  — Per-field answers for a submission.
  submission_files      — Files uploaded as part of a submission.
"""

from __future__ import annotations

from datetime import datetime, timezone
from sqlalchemy import (
    Boolean, Column, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint,
)
from db import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class SubmissionTemplate(Base):
    """One final submission form template per event (1-to-1 with club_events)."""

    __tablename__ = "submission_templates"

    __table_args__ = (
        UniqueConstraint("event_id", name="uq_submission_template_event"),
    )

    id           = Column(Integer, primary_key=True, index=True)
    event_id     = Column(Integer, ForeignKey("club_events.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    is_open      = Column(Boolean, nullable=False, default=False)
    title        = Column(String(255), nullable=False, default="Final Submission")
    instructions = Column(Text, nullable=True)
    deadline     = Column(DateTime(timezone=True), nullable=True)
    created_at   = Column(DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at   = Column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    def __repr__(self) -> str:  # pragma: no cover
        return f"<SubmissionTemplate id={self.id} event_id={self.event_id} is_open={self.is_open}>"


class SubmissionField(Base):
    """A single configurable field inside a SubmissionTemplate."""

    __tablename__ = "submission_fields"

    id                 = Column(Integer, primary_key=True, index=True)
    template_id        = Column(Integer, ForeignKey("submission_templates.id", ondelete="CASCADE"), nullable=False, index=True)
    label              = Column(String(255), nullable=False)
    field_type         = Column(String(30),  nullable=False)
    placeholder        = Column(String(255), nullable=True)
    required           = Column(Boolean,     nullable=False, default=False)
    options_json       = Column(Text,        nullable=True)
    order_no           = Column(Integer,     nullable=False, default=0, index=True)
    file_max_size_kb   = Column(Integer,     nullable=True)
    file_allowed_types = Column(String(255), nullable=True)
    created_at         = Column(DateTime(timezone=True), default=_utcnow, nullable=False)

    def __repr__(self) -> str:  # pragma: no cover
        return f"<SubmissionField id={self.id} label={self.label!r} type={self.field_type!r}>"


class EventSubmission(Base):
    """One final submission per registered user × event."""

    __tablename__ = "event_submissions"

    __table_args__ = (
        UniqueConstraint("event_id", "user_id", name="uq_submission_event_user"),
    )

    id              = Column(Integer, primary_key=True, index=True)
    event_id        = Column(Integer, ForeignKey("club_events.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id         = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    registration_id = Column(Integer, ForeignKey("event_registrations.id", ondelete="CASCADE"), nullable=False, index=True)
    team_name       = Column(String(255), nullable=True)
    submitted_at    = Column(DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at      = Column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    def __repr__(self) -> str:  # pragma: no cover
        return f"<EventSubmission id={self.id} event_id={self.event_id} user_id={self.user_id}>"


class SubmissionResponse(Base):
    """Per-field answer for a single final submission."""

    __tablename__ = "submission_responses"

    id            = Column(Integer, primary_key=True, index=True)
    submission_id = Column(Integer, ForeignKey("event_submissions.id", ondelete="CASCADE"), nullable=False, index=True)
    field_id      = Column(Integer, ForeignKey("submission_fields.id", ondelete="CASCADE"), nullable=False, index=True)
    value         = Column(Text, nullable=True)

    def __repr__(self) -> str:  # pragma: no cover
        return f"<SubmissionResponse sub={self.submission_id} field={self.field_id}>"


class SubmissionFile(Base):
    """Files uploaded as part of a final submission."""

    __tablename__ = "submission_files"

    id            = Column(Integer, primary_key=True, index=True)
    submission_id = Column(Integer, ForeignKey("event_submissions.id", ondelete="CASCADE"), nullable=False, index=True)
    field_id      = Column(Integer, ForeignKey("submission_fields.id", ondelete="CASCADE"), nullable=False, index=True)
    file_url      = Column(String(500), nullable=False)
    local_path    = Column(String(500), nullable=True)
    original_name = Column(String(255), nullable=True)
    uploaded_at   = Column(DateTime(timezone=True), default=_utcnow, nullable=False)

    def __repr__(self) -> str:  # pragma: no cover
        return f"<SubmissionFile id={self.id} sub={self.submission_id} url={self.file_url!r}>"
