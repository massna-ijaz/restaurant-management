from __future__ import annotations

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictError, NotFoundError
from app.modules.menu.models import MenuCategory, MenuItem
from app.modules.menu.repository import MenuRepository
from app.modules.menu.schemas import CategoryCreate, MenuItemCreate


class MenuService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.repository = MenuRepository(session)

    async def create_category(self, data: CategoryCreate) -> MenuCategory:
        name = data.name.strip()
        if await self.repository.get_category_by_name(name) is not None:
            raise ConflictError("A category with this name already exists")

        category = MenuCategory(name=name, description=data.description)
        self.repository.add_category(category)
        try:
            await self.session.commit()
        except IntegrityError as exc:
            await self.session.rollback()
            raise ConflictError("A category with this name already exists") from exc
        await self.session.refresh(category)
        return category

    async def create_item(self, data: MenuItemCreate) -> MenuItem:
        if await self.repository.get_category(data.category_id) is None:
            raise NotFoundError("Menu category not found")

        name = data.name.strip()
        if await self.repository.get_item_by_name(name) is not None:
            raise ConflictError("A menu item with this name already exists")

        item = MenuItem(
            category_id=data.category_id,
            name=name,
            description=data.description,
            selling_price=data.selling_price,
            is_available=data.is_available,
        )
        self.repository.add_item(item)
        try:
            await self.session.commit()
        except IntegrityError as exc:
            await self.session.rollback()
            raise ConflictError("A menu item with this name already exists") from exc
        await self.session.refresh(item)
        return item
