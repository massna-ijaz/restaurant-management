from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class RecipeComponentWrite(BaseModel):
    ingredient_id: UUID
    quantity: Decimal = Field(gt=0, max_digits=12, decimal_places=3)


class RecipeReplace(BaseModel):
    items: list[RecipeComponentWrite] = Field(min_length=1)


class RecipeComponentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    ingredient_id: UUID
    quantity: Decimal
    created_at: datetime


class RecipeRead(BaseModel):
    menu_item_id: UUID
    items: list[RecipeComponentRead]
