from __future__ import annotations

from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictError, NotFoundError
from app.modules.inventory.repository import InventoryRepository
from app.modules.menu.repository import MenuRepository
from app.modules.recipes.models import RecipeItem
from app.modules.recipes.repository import RecipeRepository
from app.modules.recipes.schemas import RecipeReplace


class RecipeService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.repository = RecipeRepository(session)

    async def replace_recipe(self, menu_item_id: UUID, data: RecipeReplace) -> list[RecipeItem]:
        if await MenuRepository(self.session).get_item(menu_item_id) is None:
            raise NotFoundError("Menu item not found")

        ingredient_ids = [item.ingredient_id for item in data.items]
        if len(set(ingredient_ids)) != len(ingredient_ids):
            raise ConflictError("Each ingredient can appear only once in a recipe")

        ingredients = await InventoryRepository(self.session).get_many(ingredient_ids)
        missing_ids = set(ingredient_ids) - ingredients.keys()
        if missing_ids:
            raise NotFoundError(f"Recipe references {len(missing_ids)} unknown ingredient(s)")

        components = [
            RecipeItem(
                menu_item_id=menu_item_id,
                ingredient_id=item.ingredient_id,
                quantity=item.quantity,
            )
            for item in data.items
        ]
        await self.repository.replace(menu_item_id, components)
        await self.session.commit()
        return await self.repository.list_for_menu_item(menu_item_id)
