from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session

from app.db import get_session
from app.models import User
from app.schemas import CartItemAdd, CartItemUpdate, CartLineRead, CartRead
from app.security import get_current_user
from app.services import cart as cart_service

router = APIRouter(prefix="/api/cart", tags=["cart"])


def to_cart_read(summary: cart_service.CartSummary) -> CartRead:
    return CartRead(
        items=[CartLineRead(**line.__dict__) for line in summary.lines],
        subtotal_paise=summary.subtotal_paise,
        discount_code=summary.discount_code,
        discount_paise=summary.discount_paise,
        total_paise=summary.total_paise,
    )


def _summary_or_error(session: Session, user: User, code: str | None) -> CartRead:
    try:
        return to_cart_read(cart_service.summarize(session, user.id, code))
    except cart_service.CartError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get("", response_model=CartRead)
def get_cart(
    code: str | None = None,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> CartRead:
    """The signed-in shopper's cart. Pass ?code=WELCOME10 to preview a discount."""
    return _summary_or_error(session, user, code)


@router.post("/items", response_model=CartRead)
def add_to_cart(
    body: CartItemAdd,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> CartRead:
    try:
        cart_service.add_item(session, user.id, body.product_id, body.quantity)
    except cart_service.CartError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
    return _summary_or_error(session, user, None)


@router.patch("/items/{product_id}", response_model=CartRead)
def update_quantity(
    product_id: int,
    body: CartItemUpdate,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> CartRead:
    try:
        cart_service.set_quantity(session, user.id, product_id, body.quantity)
    except cart_service.CartError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
    return _summary_or_error(session, user, None)


@router.delete("/items/{product_id}", response_model=CartRead)
def remove_from_cart(
    product_id: int,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> CartRead:
    try:
        cart_service.remove_item(session, user.id, product_id)
    except cart_service.CartError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
    return _summary_or_error(session, user, None)
