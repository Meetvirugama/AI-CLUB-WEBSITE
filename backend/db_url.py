"""The database URL for one-off scripts, from DATABASE_URL in backend/.env. Never write it in code."""

import os
import sys

from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))


def asyncpg_url() -> str:
    """DATABASE_URL in the plain postgresql:// form asyncpg.connect() takes."""
    url = os.getenv("DATABASE_URL", "")
    if not url:
        sys.exit("DATABASE_URL is not set: add it to backend/.env")
    for prefix in ("postgresql+asyncpg://", "postgres://"):
        if url.startswith(prefix):
            url = "postgresql://" + url[len(prefix):]
    return url
