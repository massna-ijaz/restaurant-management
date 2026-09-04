from __future__ import annotations

from datetime import date
from decimal import Decimal
from typing import TYPE_CHECKING
from uuid import UUID

from sqlalchemy import Date, ForeignKey, Index, Numeric, String, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base, TimestampMixin, UUIDPrimaryKeyMixin

if TYPE_CHECKING:
    from app.modules.menu.models import MenuItem


class ForecastRun(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "forecast_runs"

    model_name: Mapped[str] = mapped_column(String(50), nullable=False)
    mae: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    wape: Mapped[Decimal] = mapped_column(Numeric(10, 4), nullable=False)
    baseline_mae: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    baseline_wape: Mapped[Decimal] = mapped_column(Numeric(10, 4), nullable=False)

    results: Mapped[list[ForecastResult]] = relationship(
        back_populates="run", cascade="all, delete-orphan"
    )


class ForecastResult(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "forecast_results"
    __table_args__ = (
        Index("ix_forecast_results_item_date", "menu_item_id", "forecast_date"),
    )

    run_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("forecast_runs.id", ondelete="CASCADE"), nullable=False
    )
    menu_item_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("menu_items.id", ondelete="CASCADE"), nullable=False
    )
    forecast_date: Mapped[date] = mapped_column(Date, nullable=False)
    predicted_quantity: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    lower_bound: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    upper_bound: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)

    run: Mapped[ForecastRun] = relationship(back_populates="results")
    menu_item: Mapped[MenuItem] = relationship()
