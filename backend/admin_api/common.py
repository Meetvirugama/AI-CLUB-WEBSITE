"""
admin_api/common.py
-------------------
Shared pieces of the admin API: the page envelope every list endpoint returns, and the query
parameters every list endpoint accepts.

    GET /api/admin/<resource>?q=&sort=&order=asc|desc&page=1&page_size=50
    → { "items": [...], "total": 51, "page": 1, "page_size": 50, "pages": 2 }
"""

import math
from typing import Generic, List, Literal, Optional, TypeVar

from fastapi import Query
from pydantic import BaseModel
from sqlalchemy import Select, func, select
from sqlalchemy.ext.asyncio import AsyncSession

T = TypeVar("T")

MAX_PAGE_SIZE = 200


class Page(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    page_size: int
    pages: int


class ListParams:
    """Search, sort and paging, the same on every admin list."""

    def __init__(
        self,
        q: Optional[str] = Query(None, max_length=200, description="Text search"),
        sort: Optional[str] = Query(None, max_length=40),
        order: Literal["asc", "desc"] = Query("asc"),
        page: int = Query(1, ge=1),
        page_size: int = Query(50, ge=1, le=MAX_PAGE_SIZE),
    ):
        self.q = (q or "").strip() or None
        self.sort = sort
        self.order = order
        self.page = page
        self.page_size = page_size

    def like(self) -> Optional[str]:
        if not self.q:
            return None
        escaped = self.q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        return f"%{escaped}%"


async def paginate(db: AsyncSession, stmt: Select, params: ListParams):
    """Runs `stmt` for one page and counts the whole result. Returns (rows, total)."""
    total = await db.scalar(select(func.count()).select_from(stmt.order_by(None).subquery()))
    rows = (await db.execute(stmt.limit(params.page_size).offset((params.page - 1) * params.page_size))).scalars().all()
    return rows, int(total or 0)


def page_of(items: list, total: int, params: ListParams) -> dict:
    return {
        "items": items,
        "total": total,
        "page": params.page,
        "page_size": params.page_size,
        "pages": max(1, math.ceil(total / params.page_size)),
    }


def json_list(raw: Optional[str]) -> List[str]:
    """A JSON array of strings stored in a text column; falls back to comma-separated text."""
    import json
    if not raw:
        return []
    try:
        v = json.loads(raw)
        if isinstance(v, list):
            return [str(x).strip() for x in v if str(x).strip()]
        return [str(v)]
    except ValueError:
        return [t.strip() for t in raw.split(",") if t.strip()]
