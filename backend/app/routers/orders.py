from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session

from app.db import get_session
from app.models import User
from app.schemas import OrderRead
from app.security import get_current_user
from app.services import orders as order_service

router = APIRouter(prefix="/api/orders", tags=["orders"])


@router.get("", response_model=list[OrderRead])
def list_my_orders(
    user: User = Depends(get_current_user), session: Session = Depends(get_session)
) -> list[OrderRead]:
    """The signed-in shopper's orders, newest first (FR-09)."""
    return [
        order_service.to_order_read(session, order)
        for order in order_service.list_orders(session, user.id)
    ]


@router.get("/{order_id}", response_model=OrderRead)
def get_order(
    order_id: int,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> OrderRead:
    """One of the signed-in shopper's orders, with its items (FR-10).

    Someone else's order gets the same 404 as a missing one, so shoppers can't
    discover which order numbers exist.
    """
    order = order_service.get_order_for_user(session, order_id, user.id)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return order_service.to_order_read(session, order)
