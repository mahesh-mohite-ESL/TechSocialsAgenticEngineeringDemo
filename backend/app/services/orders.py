"""Checkout: turn a cart into a paid order (payment is mocked)."""

from sqlmodel import Session, select

from app.models import Order, OrderItem
from app.schemas import OrderItemRead, OrderRead
from app.services import cart as cart_service


def checkout(session: Session, user_id: int, discount_code: str | None) -> Order:
    summary = cart_service.summarize(session, user_id, discount_code)
    if not summary.lines:
        raise cart_service.CartError("Your cart is empty")

    # Mock payment: always succeeds. No card details are collected or stored.
    order = Order(
        user_id=user_id,
        status="paid",
        subtotal_paise=summary.subtotal_paise,
        discount_code=summary.discount_code,
        discount_paise=summary.discount_paise,
        total_paise=summary.total_paise,
    )
    session.add(order)
    session.flush()

    for line in summary.lines:
        session.add(
            OrderItem(
                order_id=order.id,
                product_id=line.product_id,
                product_name=line.name,
                unit_price_paise=line.unit_price_paise,
                quantity=line.quantity,
                line_total_paise=line.line_total_paise,
            )
        )

    cart_service.clear(session, user_id)
    session.commit()
    session.refresh(order)
    return order


def to_order_read(session: Session, order: Order) -> OrderRead:
    items = session.exec(
        select(OrderItem).where(OrderItem.order_id == order.id).order_by(OrderItem.id)
    ).all()
    return OrderRead(
        id=order.id,
        created_at=order.created_at,
        status=order.status,
        subtotal_paise=order.subtotal_paise,
        discount_code=order.discount_code,
        discount_paise=order.discount_paise,
        total_paise=order.total_paise,
        items=[
            OrderItemRead(
                product_id=item.product_id,
                product_name=item.product_name,
                unit_price_paise=item.unit_price_paise,
                quantity=item.quantity,
                line_total_paise=item.line_total_paise,
            )
            for item in items
        ],
    )


def list_orders(session: Session, user_id: int) -> list[Order]:
    return list(
        session.exec(
            select(Order)
            .where(Order.user_id == user_id)
            .order_by(Order.created_at.desc(), Order.id.desc())
        ).all()
    )


def get_order_for_user(session: Session, user_id: int, order_id: int) -> Order | None:
    """The order only if it belongs to this user (None for missing or someone else's)."""
    return session.exec(select(Order).where(Order.id == order_id, Order.user_id == user_id)).first()
