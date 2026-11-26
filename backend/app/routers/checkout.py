from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session

from app.db import get_session
from app.models import User
from app.schemas import CheckoutRequest, OrderRead
from app.security import get_current_user
from app.services import cart as cart_service
from app.services import orders as order_service

router = APIRouter(prefix="/api", tags=["checkout"])


@router.post("/checkout", response_model=OrderRead, status_code=status.HTTP_201_CREATED)
def checkout(
    body: CheckoutRequest,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> OrderRead:
    """Place an order for everything in the cart. Payment is mocked and always succeeds."""
    try:
        order = order_service.checkout(session, user.id, body.discount_code)
    except cart_service.CartError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
    return order_service.to_order_read(session, order)
