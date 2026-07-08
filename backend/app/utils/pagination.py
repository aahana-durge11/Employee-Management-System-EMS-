import math
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.orm import Session, Query

from app.core.config import settings


def paginate(db: Session, query: Query, page: int, page_size: int) -> tuple[list[Any], int, int]:
    """Applies offset/limit pagination to a SQLAlchemy query.

    Returns (items, total_count, total_pages).
    """
    page = max(page, 1)
    page_size = min(max(page_size, 1), settings.MAX_PAGE_SIZE)

    total = query.order_by(None).with_entities(func.count()).scalar() or 0
    items = query.offset((page - 1) * page_size).limit(page_size).all()
    total_pages = math.ceil(total / page_size) if total else 0

    return items, total, total_pages
