"""
admin_api/crud.py
-----------------
Builds the standard admin endpoints for one table, so every content section of the admin
console behaves the same way:

  GET    <prefix>               list: ?q= &sort= &order= &page= &page_size= plus the section's filters
  GET    <prefix>/summary       counts for the header strip
  POST   <prefix>               create (validated by the section's create schema)
  PATCH  <prefix>/{id}          update the fields sent (PUT is accepted too, for older clients)
  DELETE <prefix>/{id}          delete
  POST   <prefix>/reorder       { "ids": [...] } sets the order column to the list's order
                                (only for sections that have one)
"""

from typing import Any, Awaitable, Callable, Dict, List, Optional, Sequence, Tuple, Type

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from db import get_db
from events.admin import require_admin

from .common import ListParams, Page, page_of, paginate


def clean(v: Optional[str]) -> Optional[str]:
    """Trims text; blank becomes None."""
    if v is None:
        return None
    v = v.strip()
    return v or None


def check_url(v: Optional[str], what: str = "Link") -> Optional[str]:
    """A web address, or a site path such as /images/x.jpg."""
    v = clean(v)
    if v is None:
        return None
    if not (v.startswith(("http://", "https://")) or v.startswith("/")):
        raise ValueError(f"{what} must start with https:// (or / for a file on this site).")
    if any(c.isspace() for c in v):
        raise ValueError(f"{what} can't contain spaces.")
    return v


class Reorder(BaseModel):
    ids: List[int] = Field(..., min_length=1, max_length=1000)


def no_filters() -> list:
    return []


def crud_router(
    *,
    prefix: str,
    tag: str,
    model,
    out: Type[BaseModel],
    create: Type[BaseModel],
    patch: Type[BaseModel],
    noun: str,
    search: Sequence[Any] = (),
    sorts: Optional[Dict[str, Any]] = None,
    default_sort: Tuple[Any, bool] = (None, True),
    default_order: Optional[Sequence[Any]] = None,
    filters: Callable[..., list] = no_filters,
    summary: Optional[Callable[[AsyncSession], Awaitable[BaseModel]]] = None,
    summary_model: Optional[Type[BaseModel]] = None,
    order_column: Optional[str] = None,
    before_save: Optional[Callable[[AsyncSession, Any, dict], Awaitable[None]]] = None,
) -> APIRouter:
    """
    `filters` is a FastAPI dependency: its parameters become query parameters and it returns
    WHERE clauses. `default_sort` is (column, descending) for when no ?sort= is given;
    `default_order` replaces it with full ORDER BY clauses (to match how the public page sorts).
    `before_save(db, row, data)` may check or adjust `data` before it is written.
    """
    router = APIRouter(prefix=prefix, tags=[tag], dependencies=[Depends(require_admin)])
    sorts = sorts or {}
    pk = model.id
    default_col = default_sort[0] if default_sort[0] is not None else pk

    async def _get(db: AsyncSession, item_id: int):
        row = await db.get(model, item_id)
        if row is None:
            raise HTTPException(status_code=404, detail=f"{noun} not found.")
        return row

    async def _write(db: AsyncSession, row, data: dict):
        if before_save:
            await before_save(db, row, data)
        for key, value in data.items():
            setattr(row, key, value)

    @router.get("", response_model=Page[out])
    async def list_items(params: ListParams = Depends(), where: list = Depends(filters), db: AsyncSession = Depends(get_db)):
        stmt = select(model)
        for clause in where:
            stmt = stmt.where(clause)
        if (like := params.like()) and search:
            stmt = stmt.where(or_(*(c.ilike(like, escape="\\") for c in search)))
        if params.sort in sorts:
            col, desc = sorts[params.sort], params.order == "desc"
            stmt = stmt.order_by(col.desc() if desc else col.asc(), pk.desc() if desc else pk.asc())
        elif default_order is not None:
            stmt = stmt.order_by(*default_order, pk.desc())
        else:
            col, desc = default_col, default_sort[1]
            stmt = stmt.order_by(col.desc() if desc else col.asc(), pk.desc() if desc else pk.asc())
        rows, total = await paginate(db, stmt, params)
        return page_of([out.model_validate(r, from_attributes=True) for r in rows], total, params)

    if summary is not None:
        @router.get("/summary", response_model=summary_model)
        async def get_summary(db: AsyncSession = Depends(get_db)):
            return await summary(db)

    if order_column:
        @router.post("/reorder")
        async def reorder(body: Reorder, db: AsyncSession = Depends(get_db)):
            rows = {r.id: r for r in (await db.execute(select(model).where(pk.in_(body.ids)))).scalars()}
            missing = [i for i in body.ids if i not in rows]
            if missing:
                raise HTTPException(status_code=404, detail=f"{noun} {missing[0]} not found.")
            for n, item_id in enumerate(body.ids):
                setattr(rows[item_id], order_column, n)
            await db.commit()
            return {"reordered": len(body.ids)}

    @router.post("", response_model=out, status_code=status.HTTP_201_CREATED)
    async def create_item(body: create, db: AsyncSession = Depends(get_db)):  # type: ignore[valid-type]
        row = model()
        await _write(db, row, body.model_dump(exclude_none=True))
        db.add(row)
        await db.commit()
        await db.refresh(row)
        return out.model_validate(row, from_attributes=True)

    async def update_item(item_id: int, body: patch, db: AsyncSession = Depends(get_db)):  # type: ignore[valid-type]
        row = await _get(db, item_id)
        await _write(db, row, body.model_dump(exclude_unset=True))
        await db.commit()
        await db.refresh(row)
        return out.model_validate(row, from_attributes=True)

    router.patch("/{item_id}", response_model=out)(update_item)
    router.put("/{item_id}", response_model=out, include_in_schema=False)(update_item)

    @router.delete("/{item_id}")
    async def delete_item(item_id: int, db: AsyncSession = Depends(get_db)):
        row = await _get(db, item_id)
        await db.delete(row)
        await db.commit()
        return {"deleted": item_id}

    return router
