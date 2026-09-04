from __future__ import annotations

from datetime import date
from decimal import Decimal
from typing import TYPE_CHECKING
from uuid import UUID

from sqlalchemy import Boolean, CheckConstraint, Date, ForeignKey, Index, Numeric, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.common.enums import ExpenseCategory, RecurrencePeriod
from app.core.database import Base, TimestampMixin, UUIDPrimaryKeyMixin, database_enum

if TYPE_CHECKING:
    from app.modules.auth.models import User


class Expense(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "expenses"
    __table_args__ = (
        CheckConstraint("amount > 0", name="expense_amount_positive"),
        Index("ix_expenses_expense_date", "expense_date"),
        Index("ix_expenses_category", "category"),
    )

    category: Mapped[ExpenseCategory] = mapped_column(
        database_enum(ExpenseCategory, "expense_category"), nullable=False
    )
    amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    expense_date: Mapped[date] = mapped_column(Date, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    is_recurring: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    recurrence_period: Mapped[RecurrencePeriod] = mapped_column(
        database_enum(RecurrencePeriod, "recurrence_period"),
        default=RecurrencePeriod.NONE,
        nullable=False,
    )
    created_by_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )

    created_by: Mapped[User] = relationship()
