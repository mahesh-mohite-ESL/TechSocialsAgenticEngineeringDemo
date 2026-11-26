"""Load the demo data: three users, the product catalogue and two past orders.

Run with `python -m app.seed --reset` from the backend folder (npm run setup does this).
All people, products and orders are fictional.
"""

import argparse
import json
from datetime import UTC, datetime
from pathlib import Path

from sqlmodel import Session, SQLModel, select

from app.db import engine, init_db
from app.models import Order, OrderItem, Product, User
from app.security import hash_password

SEED_DIR = Path(__file__).resolve().parent / "seed_data"

DEMO_PASSWORD = "demo1234"

DEMO_USERS = [
    {"email": "alice@voltshop.test", "name": "Alice Shopper", "is_admin": False},
    {"email": "bob@voltshop.test", "name": "Bob Buyer", "is_admin": False},
    {"email": "admin@voltshop.test", "name": "Asha Admin", "is_admin": True},
]

# (customer email, created_at, [(product name, quantity)])
DEMO_ORDERS = [
    (
        "alice@voltshop.test",
        datetime(2026, 11, 2, 10, 15, tzinfo=UTC),
        [("Breeze True Wireless Earbuds", 1), ("Link USB-C Cable 2 m", 2)],
    ),
    (
        "bob@voltshop.test",
        datetime(2026, 11, 9, 16, 40, tzinfo=UTC),
        [("Comet Lite Smartphone", 1), ("Shield Tempered Glass Protector", 1)],
    ),
]


def seed_database(session: Session) -> None:
    users = {}
    for data in DEMO_USERS:
        user = User(**data, password_hash=hash_password(DEMO_PASSWORD))
        session.add(user)
        users[user.email] = user

    products = {}
    for data in json.loads((SEED_DIR / "products.json").read_text(encoding="utf-8")):
        product = Product(**data)
        session.add(product)
        products[product.name] = product
    session.flush()

    for email, created_at, lines in DEMO_ORDERS:
        subtotal = sum(products[name].price_paise * qty for name, qty in lines)
        order = Order(
            user_id=users[email].id,
            created_at=created_at,
            status="paid",
            subtotal_paise=subtotal,
            total_paise=subtotal,
        )
        session.add(order)
        session.flush()
        for name, qty in lines:
            product = products[name]
            session.add(
                OrderItem(
                    order_id=order.id,
                    product_id=product.id,
                    product_name=product.name,
                    unit_price_paise=product.price_paise,
                    quantity=qty,
                    line_total_paise=product.price_paise * qty,
                )
            )
    session.commit()


def main() -> None:
    parser = argparse.ArgumentParser(description="Load the VoltShop demo data")
    parser.add_argument("--reset", action="store_true", help="delete all data first")
    args = parser.parse_args()

    if args.reset:
        SQLModel.metadata.drop_all(engine)
    init_db()
    with Session(engine) as session:
        if session.exec(select(User)).first() is not None:
            print("Demo data already loaded. Use --reset to start again.")
            return
        seed_database(session)
    print(f"Loaded demo data. Sign in as alice@voltshop.test / {DEMO_PASSWORD}")


if __name__ == "__main__":
    main()
