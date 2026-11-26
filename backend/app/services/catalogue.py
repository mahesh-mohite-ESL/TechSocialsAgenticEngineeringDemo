"""Catalogue rules: searching, filtering and sorting products (FR-01 to FR-03)."""

from typing import Literal

from sqlalchemy import func, or_
from sqlmodel import Session, select

from app.models import Product

SortOption = Literal["name", "price_asc", "price_desc"]

_ORDERING = {
    "name": (Product.name,),
    "price_asc": (Product.price_paise, Product.name),
    "price_desc": (Product.price_paise.desc(), Product.name),
}


def _like_pattern(text: str) -> str:
    escaped = text.lower().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return f"%{escaped}%"


def search_products(
    session: Session,
    q: str | None = None,
    category: str | None = None,
    sort: SortOption = "name",
) -> list[Product]:
    statement = select(Product)

    text = (q or "").strip()
    if text:
        pattern = _like_pattern(text)
        statement = statement.where(
            or_(
                func.lower(Product.name).like(pattern, escape="\\"),
                func.lower(Product.description).like(pattern, escape="\\"),
            )
        )

    if category:
        statement = statement.where(Product.category == category)

    return list(session.exec(statement.order_by(*_ORDERING[sort])).all())
