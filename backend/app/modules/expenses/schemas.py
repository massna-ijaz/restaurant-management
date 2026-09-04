from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from app.common.enums import ExpenseCategory, RecurrencePeriod

ExpenseDescription = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=2, max_length=500)
]


class ExpenseCreate(BaseModel):
    category: ExpenseCategory
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    expense_date: date
    description: ExpenseDescription
    is_recurring: bool = False
    recurrence_period: RecurrencePeriod = RecurrencePeriod.NONE


class ExpenseRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    category: ExpenseCategory
    amount: Decimal
    expense_date: date
    description: str
    is_recurring: bool
    recurrence_period: RecurrencePeriod
    created_by_id: UUID
    created_at: datetime
    updated_at: datetime


class ExpenseCategorySummary(BaseModel):
    category: ExpenseCategory
    total_amount: Decimal
    count: int


class ExpenseSummary(BaseModel):
    total_expenses: Decimal
    categories: list[ExpenseCategorySummary]
