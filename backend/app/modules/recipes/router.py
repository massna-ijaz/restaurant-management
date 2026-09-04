from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter

from app.common.dependencies import CurrentUser, DbSession, ManagerUser
from app.core.exceptions import NotFoundError
from app.modules.menu.repository import MenuRepository
from app.modules.recipes.repository import RecipeRepository
from app.modules.recipes.schemas import RecipeComponentRead, RecipeRead, RecipeReplace
from app.modules.recipes.service import RecipeService

router = APIRouter(tags=["Recipes"])


@router.get("/menu-items/{menu_item_id}/recipe", response_model=RecipeRead)
async def read_recipe(menu_item_id: UUID, session: DbSession, _user: CurrentUser) -> RecipeRead:
    if await MenuRepository(session).get_item(menu_item_id) is None:
        raise NotFoundError("Menu item not found")
    items = await RecipeRepository(session).list_for_menu_item(menu_item_id)
    return RecipeRead(
        menu_item_id=menu_item_id,
        items=[RecipeComponentRead.model_validate(item) for item in items],
    )


@router.put("/menu-items/{menu_item_id}/recipe", response_model=RecipeRead)
async def replace_recipe(
    menu_item_id: UUID,
    data: RecipeReplace,
    session: DbSession,
    _manager: ManagerUser,
) -> RecipeRead:
    items = await RecipeService(session).replace_recipe(menu_item_id, data)
    return RecipeRead(
        menu_item_id=menu_item_id,
        items=[RecipeComponentRead.model_validate(item) for item in items],
    )
