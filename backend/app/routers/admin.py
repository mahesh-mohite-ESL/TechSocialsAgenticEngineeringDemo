from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from app.db import get_session
from app.models import Product, User
from app.schemas import ProductCreate, ProductRead, ProductUpdate
from app.security import require_admin

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/products", response_model=list[ProductRead])
def admin_list_products(
    _admin: User = Depends(require_admin), session: Session = Depends(get_session)
) -> list[Product]:
    return list(session.exec(select(Product).order_by(Product.id)).all())


@router.post("/products", response_model=ProductRead, status_code=status.HTTP_201_CREATED)
def admin_create_product(
    body: ProductCreate,
    _admin: User = Depends(require_admin),
    session: Session = Depends(get_session),
) -> Product:
    product = Product(**body.model_dump())
    session.add(product)
    session.commit()
    session.refresh(product)
    return product


@router.patch("/products/{product_id}", response_model=ProductRead)
def admin_update_product(
    product_id: int,
    body: ProductUpdate,
    _admin: User = Depends(require_admin),
    session: Session = Depends(get_session),
) -> Product:
    product = session.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(product, field, value)
    session.add(product)
    session.commit()
    session.refresh(product)
    return product
