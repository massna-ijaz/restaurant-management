from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING
from uuid import UUID

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.common.enums import OrderStatus
from app.core.database import (
    Base,
    TimestampMixin,
    UUIDPrimaryKeyMixin,
    database_enum,
)

if TYPE_CHECKING:
    from app.modules.auth.models import User
    from app.modules.inventory.models import Ingredient
    from app.modules.menu.models import MenuItem


class Order(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "orders"
    __table_args__ = (
        CheckConstraint("subtotal >= 0", name="subtotal_nonnegative"),
        CheckConstraint("discount_amount >= 0", name="discount_nonnegative"),
        CheckConstraint("total_amount >= 0", name="total_nonnegative"),
        CheckConstraint("discount_amount <= subtotal", name="discount_not_above_subtotal"),
        Index("ix_orders_status_created_at", "status", "created_at"),
    )

    status: Mapped[OrderStatus] = mapped_column(
        database_enum(OrderStatus, "order_status"), default=OrderStatus.PENDING, nullable=False
    )
    subtotal: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    discount_amount: Mapped[Decimal] = mapped_column(
        Numeric(12, 2), default=Decimal("0"), nullable=False
    )
    total_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_by_id: Mapped[UUID] = mapped_column(
        ForeignKey("users.id", ondelete="RESTRICT"), index=True, nullable=False
    )
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    inventory_deducted_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    created_by: Mapped[User] = relationship(back_populates="orders")
    items: Mapped[list[OrderItem]] = relationship(
        back_populates="order", cascade="all, delete-orphan", order_by="OrderItem.created_at"
    )


class OrderItem(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "order_items"
    __table_args__ = (
        CheckConstraint("quantity > 0", name="quantity_positive"),
        CheckConstraint("unit_price_snapshot >= 0", name="unit_price_nonnegative"),
        CheckConstraint("unit_cost_snapshot >= 0", name="unit_cost_nonnegative"),
        CheckConstraint("line_total >= 0", name="line_total_nonnegative"),
    )

    order_id: Mapped[UUID] = mapped_column(
        ForeignKey("orders.id", ondelete="CASCADE"), index=True, nullable=False
    )
    menu_item_id: Mapped[UUID] = mapped_column(
        ForeignKey("menu_items.id", ondelete="RESTRICT"), index=True, nullable=False
    )
    item_name_snapshot: Mapped[str] = mapped_column(String(140), nullable=False)
    unit_price_snapshot: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    unit_cost_snapshot: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    line_total: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)

    order: Mapped[Order] = relationship(back_populates="items")
    menu_item: Mapped[MenuItem] = relationship(back_populates="order_items")
    ingredient_snapshots: Mapped[list[OrderItemIngredientSnapshot]] = relationship(
        back_populates="order_item", cascade="all, delete-orphan"
    )


class OrderItemIngredientSnapshot(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Recipe quantity and cost captured when an order is placed."""

    __tablename__ = "order_item_ingredients"
    __table_args__ = (
        CheckConstraint("quantity_per_item > 0", name="quantity_per_item_positive"),
        CheckConstraint("unit_cost_snapshot >= 0", name="unit_cost_nonnegative"),
    )

    order_item_id: Mapped[UUID] = mapped_column(
        ForeignKey("order_items.id", ondelete="CASCADE"), index=True, nullable=False
    )
    ingredient_id: Mapped[UUID] = mapped_column(
        ForeignKey("ingredients.id", ondelete="RESTRICT"), index=True, nullable=False
    )
    quantity_per_item: Mapped[Decimal] = mapped_column(Numeric(12, 3), nullable=False)
    unit_cost_snapshot: Mapped[Decimal] = mapped_column(Numeric(12, 4), nullable=False)

    order_item: Mapped[OrderItem] = relationship(back_populates="ingredient_snapshots")
    ingredient: Mapped[Ingredient] = relationship()
