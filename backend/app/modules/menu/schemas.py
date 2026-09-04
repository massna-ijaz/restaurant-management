from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

CategoryName = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=2, max_length=100)
]
ItemName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=140)]


class CategoryCreate(BaseModel):
    name: CategoryName
    description: str | None = Field(default=None, max_length=500)


class CategoryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    description: str | None
    is_active: bool
    created_at: datetime


class MenuItemCreate(BaseModel):
    category_id: UUID
    name: ItemName
    description: str | None = Field(default=None, max_length=1000)
    selling_price: Decimal = Field(ge=0, max_digits=12, decimal_places=2)
    is_available: bool = True


class MenuItemRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    category_id: UUID
    name: str
    description: str | None
    selling_price: Decimal
    is_available: bool
    created_at: datetime
    updated_at: datetime
