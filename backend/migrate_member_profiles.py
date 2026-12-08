"""
migrate_member_profiles.py
--------------------------
Migration: profile fields for club members (year, skills, interests, achievements, ...) and a
live demo link for projects, filled from the member profile form.

Every column is nullable, so code that doesn't know about them keeps working: run this before
deploying the backend that reads them. Safe to run more than once.
"""

import asyncio
import os
import sys

from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "")
if not DATABASE_URL:
    print("ERROR: DATABASE_URL not set in .env")
    sys.exit(1)

if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+asyncpg://", 1)
elif DATABASE_URL.startswith("postgresql://") and not DATABASE_URL.startswith("postgresql+asyncpg://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://", 1)

from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

engine = create_async_engine(
    DATABASE_URL,
    echo=False,
    connect_args={"statement_cache_size": 0},  # required for PgBouncer transaction pooling
)

STATEMENTS = [
    "ALTER TABLE club_members ADD COLUMN IF NOT EXISTS year VARCHAR(20)",
    "ALTER TABLE club_members ADD COLUMN IF NOT EXISTS joined_year VARCHAR(10)",
    "ALTER TABLE club_members ADD COLUMN IF NOT EXISTS skills TEXT",
    "ALTER TABLE club_members ADD COLUMN IF NOT EXISTS interests TEXT",
    "ALTER TABLE club_members ADD COLUMN IF NOT EXISTS achievements TEXT",
    "ALTER TABLE club_members ADD COLUMN IF NOT EXISTS exploring TEXT",
    "ALTER TABLE club_members ADD COLUMN IF NOT EXISTS portfolio VARCHAR(500)",
    "ALTER TABLE club_projects ADD COLUMN IF NOT EXISTS demo_link VARCHAR(500)",
    # Sign-in account linked to a member, for the admin Roadmap Progress view.
    "ALTER TABLE club_members ADD COLUMN IF NOT EXISTS user_id INTEGER",
    "CREATE INDEX IF NOT EXISTS ix_club_members_user_id ON club_members (user_id)",
    # Student email, to match a member to their sign-in account.
    "ALTER TABLE club_members ADD COLUMN IF NOT EXISTS student_email VARCHAR(255)",
    "CREATE INDEX IF NOT EXISTS ix_club_members_student_email ON club_members (student_email)",
]


async def migrate():
    async with engine.begin() as conn:
        for sql in STATEMENTS:
            await conn.execute(text(sql))
            print("OK:", sql)
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(migrate())
