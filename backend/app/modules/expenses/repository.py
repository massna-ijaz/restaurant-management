from __future__ import annotations

from datetime import date
from decimal import Decimal
from typing import Sequence
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.enums import ExpenseCategory
from app.modules.expenses.models import Expense


class ExpenseRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list(
        self,
        start_date: date | None = None,
        end_date: date | None = None,
        category: ExpenseCategory | None = None,
        limit: int = 100,
        offset: int = 0,
    ) -> Sequence[Expense]:
        query = select(Expense)
        if start_date is not None:
            query = query.where(Expense.expense_date >= start_date)
        if end_date is not None:
            query = query.where(Expense.expense_date <= end_date)
        if category is not None:
            query = query.where(Expense.category == category)

        query = query.order_by(Expense.expense_date.desc()).limit(limit).offset(offset)
        result = await self.session.scalars(query)
        return result.all()

    async def get_by_id(self, expense_id: UUID) -> Expense | None:
        return await self.session.get(Expense, expense_id)

    def add(self, expense: Expense) -> None:
        self.session.add(expense)

    async def get_total_between(
        self, start_date: date, end_date: date
    ) -> Decimal:
        query = select(func.coalesce(func.sum(Expense.amount), Decimal("0"))).where(
            Expense.expense_date >= start_date, Expense.expense_date <= end_date
        )
        return await self.session.scalar(query) or Decimal("0")

    async def get_category_breakdown(
        self, start_date: date, end_date: date
    ) -> list[tuple[ExpenseCategory, Decimal, int]]:
        query = (
            select(
                Expense.category,
                func.coalesce(func.sum(Expense.amount), Decimal("0")),
                func.count(Expense.id),
            )
            .where(Expense.expense_date >= start_date, Expense.expense_date <= end_date)
            .group_by(Expense.category)
        )
        result = await self.session.execute(query)
        return [(row[0], row[1], row[2]) for row in result.all()]
