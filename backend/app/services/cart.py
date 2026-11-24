"""Cart rules: what is in a shopper's cart and what it costs.

All amounts are whole paise. Prices always come from the Product table,
never from the client.
"""

from dataclasses import dataclass

from sqlmodel import Session, select

from app.models import CartItem, Product

# Discount codes and the percentage they take off.
DISCOUNT_CODES: dict[str, int] = {"WELCOME10": 10}


class CartError(Exception):
    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


@dataclass
class CartLine:
    product_id: int
    name: str
    unit_price_paise: int
    quantity: int
    line_total_paise: int
    stock: int


@dataclass
class CartSummary:
    lines: list[CartLine]
    subtotal_paise: int
    discount_code: str | None
    discount_paise: int
    total_paise: int


def get_lines(session: Session, user_id: int) -> list[CartLine]:
    rows = session.exec(
        select(CartItem, Product)
        .join(Product, Product.id == CartItem.product_id)
        .where(CartItem.user_id == user_id)
        .order_by(CartItem.id)
    ).all()
    return [
        CartLine(
            product_id=product.id,
            name=product.name,
            unit_price_paise=product.price_paise,
            quantity=item.quantity,
            line_total_paise=product.price_paise * item.quantity,
            stock=product.stock,
        )
        for item, product in rows
    ]


def normalise_code(code: str | None) -> str | None:
    if code is None or not code.strip():
        return None
    return code.strip().upper()


def calculate_discount(lines: list[CartLine], code: str | None) -> int:
    """Return the discount in paise for a code, or raise CartError if the code is unknown."""
    code = normalise_code(code)
    if code is None:
        return 0
    percent = DISCOUNT_CODES.get(code)
    if percent is None:
        raise CartError("That discount code isn't valid")
    subtotal = sum(line.line_total_paise for line in lines)
    return (subtotal * percent + 50) // 100


def summarize(session: Session, user_id: int, code: str | None = None) -> CartSummary:
    lines = get_lines(session, user_id)
    subtotal = sum(line.line_total_paise for line in lines)
    discount = calculate_discount(lines, code)
    return CartSummary(
        lines=lines,
        subtotal_paise=subtotal,
        discount_code=normalise_code(code),
        discount_paise=discount,
        total_paise=subtotal - discount,
    )


def _find_item(session: Session, user_id: int, product_id: int) -> CartItem | None:
    return session.exec(
        select(CartItem).where(CartItem.user_id == user_id, CartItem.product_id == product_id)
    ).first()


def _check_quantity(product: Product, quantity: int) -> None:
    """FR-07: a cart quantity must be between 1 and the product's current stock."""
    if quantity < 1:
        raise CartError("Quantity must be at least 1")
    if product.stock <= 0:
        raise CartError("This product is out of stock")
    if quantity > product.stock:
        raise CartError(f"Only {product.stock} left in stock")


def add_item(session: Session, user_id: int, product_id: int, quantity: int) -> None:
    product = session.get(Product, product_id)
    if product is None:
        raise CartError("Product not found", status_code=404)
    if quantity < 1:
        raise CartError("Quantity must be at least 1")
    item = _find_item(session, user_id, product_id)
    new_quantity = quantity + (item.quantity if item else 0)
    _check_quantity(product, new_quantity)
    if item is None:
        item = CartItem(user_id=user_id, product_id=product_id, quantity=new_quantity)
    else:
        item.quantity = new_quantity
    session.add(item)
    session.commit()


def set_quantity(session: Session, user_id: int, product_id: int, quantity: int) -> None:
    item = _find_item(session, user_id, product_id)
    if item is None:
        raise CartError("That product isn't in your cart", status_code=404)
    product = session.get(Product, product_id)
    _check_quantity(product, quantity)
    item.quantity = quantity
    session.add(item)
    session.commit()


def remove_item(session: Session, user_id: int, product_id: int) -> None:
    item = _find_item(session, user_id, product_id)
    if item is None:
        raise CartError("That product isn't in your cart", status_code=404)
    session.delete(item)
    session.commit()


def clear(session: Session, user_id: int) -> None:
    for item in session.exec(select(CartItem).where(CartItem.user_id == user_id)).all():
        session.delete(item)
