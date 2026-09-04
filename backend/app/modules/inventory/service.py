from __future__ import annotations

from decimal import Decimal

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.enums import InventoryTransactionType
from app.core.exceptions import ConflictError, NotFoundError
from app.modules.auth.models import User
from app.modules.inventory.models import Ingredient, InventoryTransaction
from app.modules.inventory.repository import InventoryRepository
from app.modules.inventory.schemas import IngredientCreate, ManualStockMovementCreate

MANUAL_MOVEMENT_TYPES = {
    InventoryTransactionType.PURCHASE,
    InventoryTransactionType.WASTAGE,
    InventoryTransactionType.ADJUSTMENT,
}


class InventoryService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.repository = InventoryRepository(session)

    async def create_ingredient(self, data: IngredientCreate, actor: User) -> Ingredient:
        name = data.name.strip()
        if await self.repository.get_by_name(name) is not None:
            raise ConflictError("An ingredient with this name already exists")

        ingredient = Ingredient(
            name=name,
            base_unit=data.base_unit,
            current_stock=data.opening_stock,
            reorder_threshold=data.reorder_threshold,
            unit_cost=data.unit_cost,
        )
        try:
            self.repository.add_ingredient(ingredient)
            await self.session.flush()

            if data.opening_stock > 0:
                self.repository.add_transaction(
                    InventoryTransaction(
                        ingredient_id=ingredient.id,
                        transaction_type=InventoryTransactionType.ADJUSTMENT,
                        quantity_delta=data.opening_stock,
                        reference_type="opening_balance",
                        note="Opening stock",
                        created_by_id=actor.id,
                    )
                )
            await self.session.commit()
        except IntegrityError as exc:
            await self.session.rollback()
            raise ConflictError("An ingredient with this name already exists") from exc
        await self.session.refresh(ingredient)
        return ingredient

    async def apply_manual_movement(
        self, data: ManualStockMovementCreate, actor: User
    ) -> tuple[Ingredient, InventoryTransaction]:
        if data.transaction_type not in MANUAL_MOVEMENT_TYPES:
            raise ConflictError(
                "Order consumption and reversal movements are created by system workflows",
                code="protected_inventory_movement",
            )

        if data.quantity == 0:
            raise ConflictError("Stock movement quantity cannot be zero")
        if (
            data.transaction_type
            in {
                InventoryTransactionType.PURCHASE,
                InventoryTransactionType.WASTAGE,
            }
            and data.quantity < 0
        ):
            raise ConflictError("Purchase and wastage quantities must be positive")

        locked = await self.repository.lock_many([data.ingredient_id])
        ingredient = locked.get(data.ingredient_id)
        if ingredient is None:
            raise NotFoundError("Ingredient not found")

        quantity_delta = data.quantity
        if data.transaction_type == InventoryTransactionType.WASTAGE:
            quantity_delta = -data.quantity

        new_stock = ingredient.current_stock + quantity_delta
        if new_stock < Decimal("0"):
            raise ConflictError(
                f"Movement would make {ingredient.name} stock negative",
                code="insufficient_stock",
            )

        ingredient.current_stock = new_stock
        transaction = InventoryTransaction(
            ingredient_id=ingredient.id,
            transaction_type=data.transaction_type,
            quantity_delta=quantity_delta,
            reference_type="manual",
            note=data.note,
            created_by_id=actor.id,
        )
        self.repository.add_transaction(transaction)
        await self.session.commit()
        await self.session.refresh(ingredient)
        await self.session.refresh(transaction)
        return ingredient, transaction
