from __future__ import annotations

from collections.abc import Iterable
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.modules.menu.models import MenuItem
from app.modules.orders.models import Order, OrderItem
from app.modules.recipes.models import RecipeItem


class OrderRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_menu_items_for_pricing(
        self, menu_item_ids: Iterable[UUID]
    ) -> dict[UUID, MenuItem]:
        unique_ids = set(menu_item_ids)
        if not unique_ids:
            return {}
        statement = (
            select(MenuItem)
            .where(MenuItem.id.in_(unique_ids))
            .options(selectinload(MenuItem.recipe_items).selectinload(RecipeItem.ingredient))
        )
        items = (await self.session.scalars(statement)).unique().all()
        return {item.id: item for item in items}

    async def get(self, order_id: UUID) -> Order | None:
        statement = select(Order).where(Order.id == order_id).options(selectinload(Order.items))
        return await self.session.scalar(statement)

    async def get_for_status_update(self, order_id: UUID) -> Order | None:
        statement = (
            select(Order)
            .where(Order.id == order_id)
            .with_for_update()
            .options(selectinload(Order.items).selectinload(OrderItem.ingredient_snapshots))
        )
        return await self.session.scalar(statement)

    async def list(self, *, limit: int, offset: int) -> list[Order]:
        statement = (
            select(Order)
            .options(selectinload(Order.items))
            .order_by(Order.created_at.desc())
            .limit(limit)
            .offset(offset)
        )
        return list((await self.session.scalars(statement)).unique().all())

    def add(self, order: Order) -> None:
        self.session.add(order)
