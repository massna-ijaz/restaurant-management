from __future__ import annotations

from uuid import UUID

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.recipes.models import RecipeItem


class RecipeRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list_for_menu_item(self, menu_item_id: UUID) -> list[RecipeItem]:
        statement = (
            select(RecipeItem)
            .where(RecipeItem.menu_item_id == menu_item_id)
            .order_by(RecipeItem.created_at)
        )
        return list((await self.session.scalars(statement)).all())

    async def replace(self, menu_item_id: UUID, components: list[RecipeItem]) -> None:
        await self.session.execute(
            delete(RecipeItem).where(RecipeItem.menu_item_id == menu_item_id)
        )
        self.session.add_all(components)
