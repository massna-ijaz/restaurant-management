from __future__ import annotations

from collections.abc import Iterable
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.inventory.models import Ingredient, InventoryTransaction


class InventoryRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list_ingredients(self, *, limit: int, offset: int) -> list[Ingredient]:
        statement = select(Ingredient).order_by(Ingredient.name).limit(limit).offset(offset)
        return list((await self.session.scalars(statement)).all())

    async def list_low_stock(self) -> list[Ingredient]:
        statement = (
            select(Ingredient)
            .where(Ingredient.current_stock <= Ingredient.reorder_threshold)
            .order_by(Ingredient.current_stock, Ingredient.name)
        )
        return list((await self.session.scalars(statement)).all())

    async def list_transactions(self, *, limit: int, offset: int) -> list[InventoryTransaction]:
        statement = (
            select(InventoryTransaction)
            .order_by(InventoryTransaction.created_at.desc())
            .limit(limit)
            .offset(offset)
        )
        return list((await self.session.scalars(statement)).all())

    async def get(self, ingredient_id: UUID) -> Ingredient | None:
        return await self.session.get(Ingredient, ingredient_id)

    async def get_by_name(self, name: str) -> Ingredient | None:
        statement = select(Ingredient).where(func.lower(Ingredient.name) == name.strip().lower())
        return await self.session.scalar(statement)

    async def get_many(self, ingredient_ids: Iterable[UUID]) -> dict[UUID, Ingredient]:
        unique_ids = set(ingredient_ids)
        if not unique_ids:
            return {}
        statement = select(Ingredient).where(Ingredient.id.in_(unique_ids))
        ingredients = (await self.session.scalars(statement)).all()
        return {ingredient.id: ingredient for ingredient in ingredients}

    async def lock_many(self, ingredient_ids: Iterable[UUID]) -> dict[UUID, Ingredient]:
        unique_ids = sorted(set(ingredient_ids), key=str)
        if not unique_ids:
            return {}
        statement = (
            select(Ingredient)
            .where(Ingredient.id.in_(unique_ids))
            .order_by(Ingredient.id)
            .with_for_update()
        )
        ingredients = (await self.session.scalars(statement)).all()
        return {ingredient.id: ingredient for ingredient in ingredients}

    def add_ingredient(self, ingredient: Ingredient) -> None:
        self.session.add(ingredient)

    def add_transaction(self, transaction: InventoryTransaction) -> None:
        self.session.add(transaction)
