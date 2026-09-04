from __future__ import annotations

from decimal import Decimal
from typing import TYPE_CHECKING
from uuid import UUID

from sqlalchemy import CheckConstraint, ForeignKey, Numeric, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base, TimestampMixin, UUIDPrimaryKeyMixin

if TYPE_CHECKING:
    from app.modules.inventory.models import Ingredient
    from app.modules.menu.models import MenuItem


class RecipeItem(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "recipe_items"
    __table_args__ = (
        UniqueConstraint("menu_item_id", "ingredient_id", name="uq_recipe_item_ingredient"),
        CheckConstraint("quantity > 0", name="quantity_positive"),
    )

    menu_item_id: Mapped[UUID] = mapped_column(
        ForeignKey("menu_items.id", ondelete="CASCADE"), index=True, nullable=False
    )
    ingredient_id: Mapped[UUID] = mapped_column(
        ForeignKey("ingredients.id", ondelete="RESTRICT"), index=True, nullable=False
    )
    quantity: Mapped[Decimal] = mapped_column(Numeric(12, 3), nullable=False)

    menu_item: Mapped[MenuItem] = relationship(back_populates="recipe_items")
    ingredient: Mapped[Ingredient] = relationship(back_populates="recipe_items")
