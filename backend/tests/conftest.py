"""Shared test fixtures.

Each test gets a fresh in-memory database loaded with the demo data, so tests can
use the demo users (alice, bob, admin) and the seeded products by name.
"""

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.pool import StaticPool
from sqlmodel import Session, SQLModel, create_engine, select

from app.db import get_session
from app.main import app
from app.models import Product, User
from app.security import create_access_token
from app.seed import seed_database


@pytest.fixture
def session() -> Iterator[Session]:
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    SQLModel.metadata.create_all(engine)
    with Session(engine) as db:
        seed_database(db)
        yield db


@pytest.fixture
def client(session: Session) -> Iterator[TestClient]:
    app.dependency_overrides[get_session] = lambda: session
    yield TestClient(app)
    app.dependency_overrides.clear()


def _headers_for(session: Session, email: str) -> dict[str, str]:
    user = session.exec(select(User).where(User.email == email)).one()
    return {"Authorization": f"Bearer {create_access_token(user.id)}"}


@pytest.fixture
def alice_headers(session: Session) -> dict[str, str]:
    return _headers_for(session, "alice@voltshop.test")


@pytest.fixture
def bob_headers(session: Session) -> dict[str, str]:
    return _headers_for(session, "bob@voltshop.test")


@pytest.fixture
def admin_headers(session: Session) -> dict[str, str]:
    return _headers_for(session, "admin@voltshop.test")


@pytest.fixture
def product_by_name(session: Session):
    """Look up a seeded product by its exact name."""

    def _lookup(name: str) -> Product:
        return session.exec(select(Product).where(Product.name == name)).one()

    return _lookup
