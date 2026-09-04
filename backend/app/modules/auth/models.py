from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import Boolean, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.common.enums import UserRole
from app.core.database import (
    Base,
    TimestampMixin,
    UUIDPrimaryKeyMixin,
    database_enum,
)

if TYPE_CHECKING:
    from app.modules.inventory.models import InventoryTransaction
    from app.modules.orders.models import Order


class User(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "users"

    email: Mapped[str] = mapped_column(String(320), unique=True, index=True, nullable=False)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[UserRole] = mapped_column(
        database_enum(UserRole, "user_role"), default=UserRole.STAFF, nullable=False
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    orders: Mapped[list[Order]] = relationship(back_populates="created_by")
    inventory_transactions: Mapped[list[InventoryTransaction]] = relationship(
        back_populates="created_by"
    )
