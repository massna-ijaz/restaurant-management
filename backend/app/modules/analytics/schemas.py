from __future__ import annotations

from datetime import date
from decimal import Decimal
from enum import StrEnum
from uuid import UUID

from pydantic import BaseModel


class MatrixQuadrant(StrEnum):
    STARS = "Stars (High Volume, High Margin)"
    PLOWHORSES = "Plowhorses (High Volume, Low Margin)"
    PUZZLES = "Puzzles (Low Volume, High Margin)"
    DOGS = "Dogs (Low Volume, Low Margin)"


class FinancialOverview(BaseModel):
    start_date: date
    end_date: date
    total_revenue: Decimal
    cogs: Decimal
    gross_profit: Decimal
    gross_margin_percent: Decimal
    operating_expenses: Decimal
    net_profit: Decimal
    net_margin_percent: Decimal
    completed_orders_count: int
    average_order_value: Decimal


class ProductPerformanceItem(BaseModel):
    menu_item_id: UUID
    name: str
    category_name: str
    selling_price: Decimal
    recipe_cost: Decimal
    packaging_cost: Decimal
    contribution_margin: Decimal
    margin_percent: Decimal
    units_sold: int
    total_revenue: Decimal
    total_cogs: Decimal
    total_margin: Decimal
    quadrant: MatrixQuadrant
    suggested_action: str


class ProductMatrixResponse(BaseModel):
    start_date: date
    end_date: date
    median_units_sold: float
    median_margin_percent: float
    items: list[ProductPerformanceItem]
