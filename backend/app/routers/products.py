from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.db import get_session
from app.models import Product
from app.schemas import ProductRead
from app.services.catalogue import SortOption, search_products

router = APIRouter(prefix="/api", tags=["catalogue"])


@router.get("/products", response_model=list[ProductRead])
def list_products(
    q: str | None = None,
    category: str | None = None,
    sort: SortOption = "name",
    session: Session = Depends(get_session),
) -> list[Product]:
    """Products matching an optional keyword (FR-01) and category (FR-02), sorted (FR-03)."""
    return search_products(session, q=q, category=category, sort=sort)


@router.get("/products/{product_id}", response_model=ProductRead)
def get_product(product_id: int, session: Session = Depends(get_session)) -> Product:
    product = session.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.get("/categories", response_model=list[str])
def list_categories(session: Session = Depends(get_session)) -> list[str]:
    return sorted(set(session.exec(select(Product.category)).all()))
