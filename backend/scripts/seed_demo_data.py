from __future__ import annotations

import asyncio
from decimal import Decimal
import sys

if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

from sqlalchemy import select

from app import models  # noqa: F401 - registers all SQLAlchemy relationships
from app.common.enums import InventoryTransactionType, InventoryUnit, UserRole
from app.core.config import get_settings
from app.core.database import AsyncSessionFactory
from app.core.security import hash_password
from app.modules.auth.models import User
from app.modules.inventory.models import Ingredient, InventoryTransaction
from app.modules.menu.models import MenuCategory, MenuItem
from app.modules.recipes.models import RecipeItem


async def seed() -> None:
    settings = get_settings()
    if settings.seed_manager_password is None:
        raise SystemExit("Set SEED_MANAGER_PASSWORD in .env before running the seed script.")

    async with AsyncSessionFactory() as session:
        manager = await session.scalar(
            select(User).where(User.email == settings.seed_manager_email.strip().lower())
        )
        if manager is None:
            manager = User(
                email=settings.seed_manager_email.strip().lower(),
                full_name="SmartDine Manager",
                hashed_password=hash_password(settings.seed_manager_password.get_secret_value()),
                role=UserRole.MANAGER,
            )
            session.add(manager)
            await session.flush()

        category_specs = [
            ("Main Course", "Main meals prepared by the kitchen"),
            ("Drinks", "Hot and cold beverages"),
        ]
        categories: dict[str, MenuCategory] = {}
        for name, description in category_specs:
            category = await session.scalar(select(MenuCategory).where(MenuCategory.name == name))
            if category is None:
                category = MenuCategory(name=name, description=description)
                session.add(category)
                await session.flush()
            categories[name] = category

        ingredient_specs = [
            ("Chicken", InventoryUnit.GRAM, "10000", "2000", "0.85"),
            ("Rice", InventoryUnit.GRAM, "15000", "3000", "0.22"),
            ("Cooking Oil", InventoryUnit.MILLILITRE, "8000", "1500", "0.48"),
            ("Tea Leaves", InventoryUnit.GRAM, "1500", "300", "1.20"),
            ("Milk", InventoryUnit.MILLILITRE, "10000", "2000", "0.28"),
        ]
        ingredients: dict[str, Ingredient] = {}
        for name, unit, opening_stock, reorder_threshold, unit_cost in ingredient_specs:
            ingredient = await session.scalar(select(Ingredient).where(Ingredient.name == name))
            if ingredient is None:
                ingredient = Ingredient(
                    name=name,
                    base_unit=unit,
                    current_stock=Decimal(opening_stock),
                    reorder_threshold=Decimal(reorder_threshold),
                    unit_cost=Decimal(unit_cost),
                )
                session.add(ingredient)
                await session.flush()
                session.add(
                    InventoryTransaction(
                        ingredient_id=ingredient.id,
                        transaction_type=InventoryTransactionType.ADJUSTMENT,
                        quantity_delta=Decimal(opening_stock),
                        reference_type="demo_seed",
                        note="Demo opening balance",
                        created_by_id=manager.id,
                    )
                )
            ingredients[name] = ingredient

        menu_specs = [
            (
                "Chicken Rice",
                categories["Main Course"],
                "450.00",
                [("Chicken", "180"), ("Rice", "250"), ("Cooking Oil", "25")],
            ),
            (
                "Doodh Patti",
                categories["Drinks"],
                "180.00",
                [("Tea Leaves", "8"), ("Milk", "220")],
            ),
        ]
        for name, category, selling_price, recipe in menu_specs:
            menu_item = await session.scalar(select(MenuItem).where(MenuItem.name == name))
            if menu_item is not None:
                continue
            menu_item = MenuItem(
                category_id=category.id,
                name=name,
                selling_price=Decimal(selling_price),
                is_available=True,
            )
            session.add(menu_item)
            await session.flush()
            session.add_all(
                [
                    RecipeItem(
                        menu_item_id=menu_item.id,
                        ingredient_id=ingredients[ingredient_name].id,
                        quantity=Decimal(quantity),
                    )
                    for ingredient_name, quantity in recipe
                ]
            )

        await session.commit()

    print(f"Demo data is ready. Manager login: {settings.seed_manager_email}")


if __name__ == "__main__":
    asyncio.run(seed())
