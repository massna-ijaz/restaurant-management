from __future__ import annotations

from decimal import Decimal
from typing import TYPE_CHECKING
from uuid import UUID

from sqlalchemy import CheckConstraint, ForeignKey, Index, Numeric, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.common.enums import InventoryTransactionType, InventoryUnit
from app.core.database import (
    Base,
    TimestampMixin,
    UUIDPrimaryKeyMixin,
    database_enum,
)

if TYPE_CHECKING:
    from app.modules.auth.models import User
    from app.modules.recipes.models import RecipeItem


class Ingredient(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "ingredients"
    __table_args__ = (
        CheckConstraint("current_stock >= 0", name="current_stock_nonnegative"),
        CheckConstraint("reorder_threshold >= 0", name="reorder_threshold_nonnegative"),
        CheckConstraint("unit_cost >= 0", name="unit_cost_nonnegative"),
    )

    name: Mapped[str] = mapped_column(String(140), unique=True, index=True, nullable=False)
    base_unit: Mapped[InventoryUnit] = mapped_column(
        database_enum(InventoryUnit, "inventory_unit"), nullable=False
    )
    current_stock: Mapped[Decimal] = mapped_column(
        Numeric(14, 3), default=Decimal("0"), nullable=False
    )
    reorder_threshold: Mapped[Decimal] = mapped_column(
        Numeric(14, 3), default=Decimal("0"), nullable=False
    )
    unit_cost: Mapped[Decimal] = mapped_column(Numeric(12, 4), default=Decimal("0"), nullable=False)

    recipe_items: Mapped[list[RecipeItem]] = relationship(back_populates="ingredient")
    transactions: Mapped[list[InventoryTransaction]] = relationship(back_populates="ingredient")


class InventoryTransaction(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "inventory_transactions"
    __table_args__ = (
        CheckConstraint("quantity_delta <> 0", name="quantity_delta_nonzero"),
        Index("ix_inventory_transactions_reference", "reference_type", "reference_id"),
    )

    ingredient_id: Mapped[UUID] = mapped_column(
        ForeignKey("ingredients.id", ondelete="RESTRICT"), index=True, nullable=False
    )
    transaction_type: Mapped[InventoryTransactionType] = mapped_column(
        database_enum(InventoryTransactionType, "inventory_transaction_type"), nullable=False
    )
    quantity_delta: Mapped[Decimal] = mapped_column(Numeric(14, 3), nullable=False)
    reference_type: Mapped[str | None] = mapped_column(String(50), nullable=True)
    reference_id: Mapped[UUID | None] = mapped_column(Uuid(as_uuid=True), nullable=True)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_by_id: Mapped[UUID] = mapped_column(
        ForeignKey("users.id", ondelete="RESTRICT"), index=True, nullable=False
    )

    ingredient: Mapped[Ingredient] = relationship(back_populates="transactions")
    created_by: Mapped[User] = relationship(back_populates="inventory_transactions")
