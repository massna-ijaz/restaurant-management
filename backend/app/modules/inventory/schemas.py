from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from app.common.enums import InventoryTransactionType, InventoryUnit

IngredientName = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=2, max_length=140)
]


class IngredientCreate(BaseModel):
    name: IngredientName
    base_unit: InventoryUnit
    opening_stock: Decimal = Field(default=Decimal("0"), ge=0, max_digits=14, decimal_places=3)
    reorder_threshold: Decimal = Field(default=Decimal("0"), ge=0, max_digits=14, decimal_places=3)
    unit_cost: Decimal = Field(default=Decimal("0"), ge=0, max_digits=12, decimal_places=4)


class IngredientRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    base_unit: InventoryUnit
    current_stock: Decimal
    reorder_threshold: Decimal
    unit_cost: Decimal
    created_at: datetime
    updated_at: datetime


class ManualStockMovementCreate(BaseModel):
    ingredient_id: UUID
    transaction_type: InventoryTransactionType
    quantity: Decimal = Field(max_digits=14, decimal_places=3)
    note: str | None = Field(default=None, max_length=500)


class InventoryTransactionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    ingredient_id: UUID
    transaction_type: InventoryTransactionType
    quantity_delta: Decimal
    reference_type: str | None
    reference_id: UUID | None
    note: str | None
    created_by_id: UUID
    created_at: datetime


class StockMovementResult(BaseModel):
    ingredient: IngredientRead
    transaction: InventoryTransactionRead
