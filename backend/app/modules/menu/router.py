from __future__ import annotations

from fastapi import APIRouter, status

from app.common.dependencies import CurrentUser, DbSession, ManagerUser, Pagination
from app.modules.menu.repository import MenuRepository
from app.modules.menu.schemas import (
    CategoryCreate,
    CategoryRead,
    MenuItemCreate,
    MenuItemRead,
)
from app.modules.menu.service import MenuService

router = APIRouter(tags=["Menu"])


@router.get("/menu-categories", response_model=list[CategoryRead])
async def list_categories(session: DbSession, _user: CurrentUser) -> list[CategoryRead]:
    categories = await MenuRepository(session).list_categories()
    return [CategoryRead.model_validate(category) for category in categories]


@router.post("/menu-categories", response_model=CategoryRead, status_code=status.HTTP_201_CREATED)
async def create_category(
    data: CategoryCreate, session: DbSession, _manager: ManagerUser
) -> CategoryRead:
    category = await MenuService(session).create_category(data)
    return CategoryRead.model_validate(category)


@router.get("/menu-items", response_model=list[MenuItemRead])
async def list_menu_items(
    session: DbSession, pagination: Pagination, _user: CurrentUser
) -> list[MenuItemRead]:
    items = await MenuRepository(session).list_items(
        limit=pagination.limit, offset=pagination.offset
    )
    return [MenuItemRead.model_validate(item) for item in items]


@router.post("/menu-items", response_model=MenuItemRead, status_code=status.HTTP_201_CREATED)
async def create_menu_item(
    data: MenuItemCreate, session: DbSession, _manager: ManagerUser
) -> MenuItemRead:
    item = await MenuService(session).create_item(data)
    return MenuItemRead.model_validate(item)
