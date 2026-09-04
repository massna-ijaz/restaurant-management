from __future__ import annotations

from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.menu.models import MenuCategory, MenuItem


class MenuRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list_categories(self) -> list[MenuCategory]:
        statement = select(MenuCategory).order_by(MenuCategory.name)
        return list((await self.session.scalars(statement)).all())

    async def get_category(self, category_id: UUID) -> MenuCategory | None:
        return await self.session.get(MenuCategory, category_id)

    async def get_category_by_name(self, name: str) -> MenuCategory | None:
        statement = select(MenuCategory).where(
            func.lower(MenuCategory.name) == name.strip().lower()
        )
        return await self.session.scalar(statement)

    def add_category(self, category: MenuCategory) -> None:
        self.session.add(category)

    async def list_items(self, *, limit: int, offset: int) -> list[MenuItem]:
        statement = select(MenuItem).order_by(MenuItem.name).limit(limit).offset(offset)
        return list((await self.session.scalars(statement)).all())

    async def get_item(self, item_id: UUID) -> MenuItem | None:
        return await self.session.get(MenuItem, item_id)

    async def get_item_by_name(self, name: str) -> MenuItem | None:
        statement = select(MenuItem).where(func.lower(MenuItem.name) == name.strip().lower())
        return await self.session.scalar(statement)

    def add_item(self, item: MenuItem) -> None:
        self.session.add(item)
