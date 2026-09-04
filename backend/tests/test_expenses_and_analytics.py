from __future__ import annotations

from datetime import date
from decimal import Decimal
import pytest

from app.common.enums import ExpenseCategory, RecurrencePeriod, UserRole
from app.modules.analytics.calculations import (
    calculate_gross_profit,
    calculate_margin_percent,
    calculate_net_profit,
    classify_product,
)
from app.modules.analytics.schemas import MatrixQuadrant
from app.modules.auth.models import User
from app.modules.expenses.models import Expense
from app.modules.expenses.repository import ExpenseRepository
from app.modules.expenses.schemas import ExpenseCreate
from app.modules.expenses.service import ExpenseService


def test_deterministic_financial_math():
    revenue = Decimal("100000.00")
    cogs = Decimal("60000.00")
    expenses = Decimal("25000.00")

    gross_profit = calculate_gross_profit(revenue, cogs)
    assert gross_profit == Decimal("40000.00")

    net_profit = calculate_net_profit(gross_profit, expenses)
    assert net_profit == Decimal("15000.00")

    gross_margin_pct = calculate_margin_percent(gross_profit, revenue)
    assert gross_margin_pct == Decimal("40.00")

    net_margin_pct = calculate_margin_percent(net_profit, revenue)
    assert net_margin_pct == Decimal("15.00")


def test_product_matrix_classification():
    # Median units: 50, Median margin: 40%
    # High volume, High margin -> STARS
    quadrant, _ = classify_product(
        units=80,
        margin_pct=Decimal("45.00"),
        median_units=50.0,
        median_margin=40.0,
    )
    assert quadrant == MatrixQuadrant.STARS

    # High volume, Low margin -> PLOWHORSES
    quadrant, _ = classify_product(
        units=90,
        margin_pct=Decimal("30.00"),
        median_units=50.0,
        median_margin=40.0,
    )
    assert quadrant == MatrixQuadrant.PLOWHORSES

    # Low volume, High margin -> PUZZLES
    quadrant, _ = classify_product(
        units=20,
        margin_pct=Decimal("55.00"),
        median_units=50.0,
        median_margin=40.0,
    )
    assert quadrant == MatrixQuadrant.PUZZLES

    # Low volume, Low margin -> DOGS
    quadrant, _ = classify_product(
        units=15,
        margin_pct=Decimal("25.00"),
        median_units=50.0,
        median_margin=40.0,
    )
    assert quadrant == MatrixQuadrant.DOGS


@pytest.mark.asyncio
async def test_expense_service_flow(db_session):
    manager_user = User(
        email="manager@example.com",
        full_name="Test Manager",
        hashed_password="not-used",
        role=UserRole.MANAGER,
    )
    db_session.add(manager_user)
    await db_session.flush()

    service = ExpenseService(db_session)

    expense1 = await service.create_expense(
        ExpenseCreate(
            category=ExpenseCategory.RENT,
            amount=Decimal("45000.00"),
            expense_date=date(2026, 9, 1),
            description="Shop monthly rent",
            is_recurring=True,
            recurrence_period=RecurrencePeriod.MONTHLY,
        ),
        manager_user,
    )
    assert expense1.id is not None
    assert expense1.amount == Decimal("45000.00")

    expense2 = await service.create_expense(
        ExpenseCreate(
            category=ExpenseCategory.ELECTRICITY,
            amount=Decimal("12500.00"),
            expense_date=date(2026, 9, 2),
            description="Electricity bill",
        ),
        manager_user,
    )
    assert expense2.id is not None

    summary = await service.get_summary(date(2026, 9, 1), date(2026, 9, 30))
    assert summary.total_expenses == Decimal("57500.00")
    assert len(summary.categories) == 2
