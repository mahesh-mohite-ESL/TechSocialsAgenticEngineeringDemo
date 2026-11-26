"""Request and response bodies for the API."""

from datetime import datetime

from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    email: str
    password: str


class UserRead(BaseModel):
    id: int
    email: str
    name: str
    is_admin: bool


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead


class ProductRead(BaseModel):
    id: int
    name: str
    description: str
    category: str
    price_paise: int
    stock: int


class ProductCreate(BaseModel):
    name: str = Field(min_length=1)
    description: str = ""
    category: str = Field(min_length=1)
    price_paise: int = Field(ge=0)
    stock: int = Field(ge=0)


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1)
    description: str | None = None
    category: str | None = Field(default=None, min_length=1)
    price_paise: int | None = Field(default=None, ge=0)
    stock: int | None = Field(default=None, ge=0)


class CartItemAdd(BaseModel):
    product_id: int
    quantity: int = 1


class CartItemUpdate(BaseModel):
    quantity: int


class CartLineRead(BaseModel):
    product_id: int
    name: str
    unit_price_paise: int
    quantity: int
    line_total_paise: int
    stock: int


class CartRead(BaseModel):
    items: list[CartLineRead]
    subtotal_paise: int
    discount_code: str | None
    discount_paise: int
    total_paise: int


class CheckoutRequest(BaseModel):
    discount_code: str | None = None


class OrderItemRead(BaseModel):
    product_id: int
    product_name: str
    unit_price_paise: int
    quantity: int
    line_total_paise: int


class OrderRead(BaseModel):
    id: int
    created_at: datetime
    status: str
    subtotal_paise: int
    discount_code: str | None
    discount_paise: int
    total_paise: int
    items: list[OrderItemRead]
