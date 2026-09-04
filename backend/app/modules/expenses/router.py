from __future__ import annotations

from datetime import date
from typing import Annotated

from fastapi import APIRouter, Query, status

from app.common.dependencies import DbSession, ManagerUser, Pagination
from app.common.enums import ExpenseCategory
from app.modules.expenses.schemas import ExpenseCreate, ExpenseRead, ExpenseSummary
from app.modules.expenses.service import ExpenseService

router = APIRouter(prefix="/expenses", tags=["Expenses"])


@router.post("", response_model=ExpenseRead, status_code=status.HTTP_201_CREATED)
async def create_expense(
    data: ExpenseCreate, session: DbSession, manager: ManagerUser
) -> ExpenseRead:
    expense = await ExpenseService(session).create_expense(data, manager)
    return ExpenseRead.model_validate(expense)


@router.get("", response_model=list[ExpenseRead])
async def list_expenses(
    session: DbSession,
    pagination: Pagination,
    _manager: ManagerUser,
    start_date: Annotated[date | None, Query()] = None,
    end_date: Annotated[date | None, Query()] = None,
    category: Annotated[ExpenseCategory | None, Query()] = None,
) -> list[ExpenseRead]:
    expenses = await ExpenseService(session).list_expenses(
        start_date=start_date,
        end_date=end_date,
        category=category,
        limit=pagination.limit,
        offset=pagination.offset,
    )
    return [ExpenseRead.model_validate(e) for e in expenses]


@router.get("/summary", response_model=ExpenseSummary)
async def get_expense_summary(
    session: DbSession,
    _manager: ManagerUser,
    start_date: Annotated[date, Query()],
    end_date: Annotated[date, Query()],
) -> ExpenseSummary:
    return await ExpenseService(session).get_summary(start_date, end_date)
