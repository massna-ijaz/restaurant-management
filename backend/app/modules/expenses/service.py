from __future__ import annotations

from datetime import date
from decimal import Decimal
from typing import Sequence
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.common.enums import ExpenseCategory
from app.modules.auth.models import User
from app.modules.expenses.models import Expense
from app.modules.expenses.repository import ExpenseRepository
from app.modules.expenses.schemas import ExpenseCategorySummary, ExpenseCreate, ExpenseSummary


class ExpenseService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.repository = ExpenseRepository(session)

    async def create_expense(self, data: ExpenseCreate, actor: User) -> Expense:
        expense = Expense(
            category=data.category,
            amount=data.amount,
            expense_date=data.expense_date,
            description=data.description,
            is_recurring=data.is_recurring,
            recurrence_period=data.recurrence_period,
            created_by_id=actor.id,
        )
        self.repository.add(expense)
        await self.session.commit()
        await self.session.refresh(expense)
        return expense

    async def get_summary(self, start_date: date, end_date: date) -> ExpenseSummary:
        total = await self.repository.get_total_between(start_date, end_date)
        breakdown = await self.repository.get_category_breakdown(start_date, end_date)
        return ExpenseSummary(
            total_expenses=total,
            categories=[
                ExpenseCategorySummary(
                    category=row[0],
                    total_amount=row[1],
                    count=row[2],
                )
                for row in breakdown
            ],
        )

    async def list_expenses(
        self,
        start_date: date | None = None,
        end_date: date | None = None,
        category: ExpenseCategory | None = None,
        limit: int = 100,
        offset: int = 0,
    ) -> Sequence[Expense]:
        return await self.repository.list(
            start_date=start_date,
            end_date=end_date,
            category=category,
            limit=limit,
            offset=offset,
        )
