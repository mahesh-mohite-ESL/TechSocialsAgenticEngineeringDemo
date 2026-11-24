from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.db import get_session
from app.models import Product
from app.schemas import ProductRead

router = APIRouter(prefix="/api", tags=["catalogue"])


@router.get("/products", response_model=list[ProductRead])
def list_products(session: Session = Depends(get_session)) -> list[Product]:
    return list(session.exec(select(Product).order_by(Product.name)).all())


@router.get("/products/{product_id}", response_model=ProductRead)
def get_product(product_id: int, session: Session = Depends(get_session)) -> Product:
    product = session.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.get("/categories", response_model=list[str])
def list_categories(session: Session = Depends(get_session)) -> list[str]:
    return sorted(set(session.exec(select(Product.category)).all()))
