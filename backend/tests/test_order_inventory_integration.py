from __future__ import annotations

from decimal import Decimal

import pytest
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.enums import (
    InventoryTransactionType,
    InventoryUnit,
    OrderStatus,
    UserRole,
)
from app.core.exceptions import ConflictError
from app.modules.auth.models import User
from app.modules.inventory.models import Ingredient, InventoryTransaction
from app.modules.menu.models import MenuCategory, MenuItem
from app.modules.orders.schemas import OrderCreate, OrderLineCreate
from app.modules.orders.service import OrderService
from app.modules.recipes.models import RecipeItem


async def create_order_fixture(
    session: AsyncSession, *, stock: Decimal = Decimal("100")
) -> tuple[User, Ingredient, MenuItem, RecipeItem]:
    user = User(
        email="manager@example.com",
        full_name="Test Manager",
        hashed_password="not-used-in-this-test",
        role=UserRole.MANAGER,
    )
    category = MenuCategory(name="Mains")
    ingredient = Ingredient(
        name="Chicken",
        base_unit=InventoryUnit.GRAM,
        current_stock=stock,
        reorder_threshold=Decimal("10"),
        unit_cost=Decimal("1.25"),
    )
    session.add_all([user, category, ingredient])
    await session.flush()

    menu_item = MenuItem(
        category_id=category.id,
        name="Chicken Plate",
        selling_price=Decimal("350"),
    )
    session.add(menu_item)
    await session.flush()

    recipe_item = RecipeItem(
        menu_item_id=menu_item.id,
        ingredient_id=ingredient.id,
        quantity=Decimal("20"),
    )
    session.add(recipe_item)
    await session.commit()
    return user, ingredient, menu_item, recipe_item


async def move_to_ready(service: OrderService, order_id, user: User) -> None:
    await service.update_status(order_id, OrderStatus.PREPARING, user)
    await service.update_status(order_id, OrderStatus.READY, user)


async def count_consumption_transactions(session: AsyncSession) -> int:
    statement = select(func.count(InventoryTransaction.id)).where(
        InventoryTransaction.transaction_type == InventoryTransactionType.ORDER_CONSUMPTION
    )
    return int((await session.scalar(statement)) or 0)


async def test_completion_deducts_order_time_recipe_exactly_once(
    db_session: AsyncSession,
) -> None:
    user, ingredient, menu_item, recipe_item = await create_order_fixture(db_session)
    service = OrderService(db_session)
    order = await service.create_order(
        OrderCreate(items=[OrderLineCreate(menu_item_id=menu_item.id, quantity=2)]),
        user,
    )

    recipe_item.quantity = Decimal("30")
    await db_session.commit()

    await move_to_ready(service, order.id, user)
    completed = await service.update_status(order.id, OrderStatus.COMPLETED, user)
    await db_session.refresh(ingredient)

    assert completed.inventory_deducted_at is not None
    assert ingredient.current_stock == Decimal("60")
    assert await count_consumption_transactions(db_session) == 1

    repeated = await service.update_status(order.id, OrderStatus.COMPLETED, user)
    await db_session.refresh(ingredient)
    assert repeated.status == OrderStatus.COMPLETED
    assert ingredient.current_stock == Decimal("60")
    assert await count_consumption_transactions(db_session) == 1


async def test_cancelled_order_does_not_touch_inventory(db_session: AsyncSession) -> None:
    user, ingredient, menu_item, _recipe_item = await create_order_fixture(db_session)
    service = OrderService(db_session)
    order = await service.create_order(
        OrderCreate(items=[OrderLineCreate(menu_item_id=menu_item.id, quantity=2)]),
        user,
    )

    cancelled = await service.update_status(order.id, OrderStatus.CANCELLED, user)
    await db_session.refresh(ingredient)

    assert cancelled.status == OrderStatus.CANCELLED
    assert cancelled.inventory_deducted_at is None
    assert ingredient.current_stock == Decimal("100")
    assert await count_consumption_transactions(db_session) == 0


async def test_shortage_rolls_back_completion(db_session: AsyncSession) -> None:
    user, ingredient, menu_item, _recipe_item = await create_order_fixture(
        db_session, stock=Decimal("10")
    )
    service = OrderService(db_session)
    order = await service.create_order(
        OrderCreate(items=[OrderLineCreate(menu_item_id=menu_item.id, quantity=1)]),
        user,
    )
    await move_to_ready(service, order.id, user)

    with pytest.raises(ConflictError, match="Insufficient stock"):
        await service.update_status(order.id, OrderStatus.COMPLETED, user)
    await db_session.rollback()
    await db_session.refresh(ingredient)

    assert ingredient.current_stock == Decimal("10")
    assert await count_consumption_transactions(db_session) == 0
