from __future__ import annotations

from collections import defaultdict
from datetime import UTC, datetime
from decimal import ROUND_HALF_UP, Decimal
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.common.enums import InventoryTransactionType, OrderStatus
from app.core.exceptions import ConflictError, InvalidTransitionError, NotFoundError
from app.modules.auth.models import User
from app.modules.inventory.models import InventoryTransaction
from app.modules.inventory.repository import InventoryRepository
from app.modules.orders.models import Order, OrderItem, OrderItemIngredientSnapshot
from app.modules.orders.repository import OrderRepository
from app.modules.orders.schemas import OrderCreate

MONEY_PLACES = Decimal("0.01")

ALLOWED_ORDER_TRANSITIONS: dict[OrderStatus, set[OrderStatus]] = {
    OrderStatus.PENDING: {OrderStatus.PREPARING, OrderStatus.CANCELLED},
    OrderStatus.PREPARING: {OrderStatus.READY, OrderStatus.CANCELLED},
    OrderStatus.READY: {OrderStatus.COMPLETED, OrderStatus.CANCELLED},
    OrderStatus.COMPLETED: set(),
    OrderStatus.CANCELLED: set(),
}


def money(value: Decimal) -> Decimal:
    return value.quantize(MONEY_PLACES, rounding=ROUND_HALF_UP)


def ensure_transition_allowed(current: OrderStatus, target: OrderStatus) -> None:
    if target == current:
        return
    if target not in ALLOWED_ORDER_TRANSITIONS[current]:
        raise InvalidTransitionError(f"Order cannot move from {current.value} to {target.value}")


class OrderService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.repository = OrderRepository(session)
        self.inventory = InventoryRepository(session)

    async def create_order(self, data: OrderCreate, actor: User) -> Order:
        quantities: dict[UUID, int] = defaultdict(int)
        for line in data.items:
            quantities[line.menu_item_id] += line.quantity

        menu_items = await self.repository.get_menu_items_for_pricing(quantities.keys())
        missing_ids = set(quantities) - menu_items.keys()
        if missing_ids:
            raise NotFoundError(f"Order references {len(missing_ids)} unknown menu item(s)")

        unavailable = [item.name for item in menu_items.values() if not item.is_available]
        if unavailable:
            raise ConflictError(
                f"Unavailable menu item(s): {', '.join(sorted(unavailable))}",
                code="menu_item_unavailable",
            )

        without_recipes = [item.name for item in menu_items.values() if not item.recipe_items]
        if without_recipes:
            raise ConflictError(
                f"Recipe is missing for: {', '.join(sorted(without_recipes))}",
                code="menu_item_recipe_missing",
            )

        order_items: list[OrderItem] = []
        subtotal = Decimal("0")
        for item_id, quantity in quantities.items():
            menu_item = menu_items[item_id]
            unit_price = money(menu_item.selling_price)
            unit_cost = money(
                sum(
                    (
                        component.quantity * component.ingredient.unit_cost
                        for component in menu_item.recipe_items
                    ),
                    start=Decimal("0"),
                )
            )
            line_total = money(unit_price * quantity)
            subtotal += line_total
            order_items.append(
                OrderItem(
                    menu_item_id=menu_item.id,
                    item_name_snapshot=menu_item.name,
                    unit_price_snapshot=unit_price,
                    unit_cost_snapshot=unit_cost,
                    quantity=quantity,
                    line_total=line_total,
                    ingredient_snapshots=[
                        OrderItemIngredientSnapshot(
                            ingredient_id=component.ingredient_id,
                            quantity_per_item=component.quantity,
                            unit_cost_snapshot=component.ingredient.unit_cost,
                        )
                        for component in menu_item.recipe_items
                    ],
                )
            )

        subtotal = money(subtotal)
        discount = money(data.discount_amount)
        if discount > subtotal:
            raise ConflictError(
                "Discount cannot be greater than the order subtotal",
                code="discount_above_subtotal",
            )

        order = Order(
            status=OrderStatus.PENDING,
            subtotal=subtotal,
            discount_amount=discount,
            total_amount=money(subtotal - discount),
            notes=data.notes,
            created_by_id=actor.id,
            items=order_items,
        )
        self.repository.add(order)
        await self.session.commit()
        await self.session.refresh(order, attribute_names=["created_at", "updated_at"])
        return order

    async def update_status(self, order_id: UUID, target: OrderStatus, actor: User) -> Order:
        order = await self.repository.get_for_status_update(order_id)
        if order is None:
            raise NotFoundError("Order not found")

        ensure_transition_allowed(order.status, target)
        if target == order.status:
            return order

        if target == OrderStatus.COMPLETED:
            await self._consume_inventory(order, actor)
            order.completed_at = datetime.now(UTC)

        order.status = target
        await self.session.commit()
        await self.session.refresh(
            order,
            attribute_names=[
                "status",
                "completed_at",
                "inventory_deducted_at",
                "updated_at",
            ],
        )
        return order

    async def _consume_inventory(self, order: Order, actor: User) -> None:
        if order.inventory_deducted_at is not None:
            raise ConflictError(
                "Inventory has already been deducted for this order",
                code="inventory_already_deducted",
            )

        required_by_ingredient: dict[UUID, Decimal] = defaultdict(lambda: Decimal("0"))
        for order_item in order.items:
            for snapshot in order_item.ingredient_snapshots:
                required_by_ingredient[snapshot.ingredient_id] += (
                    snapshot.quantity_per_item * order_item.quantity
                )

        ingredients = await self.inventory.lock_many(required_by_ingredient.keys())
        missing_ids = set(required_by_ingredient) - ingredients.keys()
        if missing_ids:
            raise ConflictError(
                "One or more recipe ingredients no longer exist",
                code="recipe_ingredient_missing",
            )

        shortages = [
            ingredient.name
            for ingredient_id, ingredient in ingredients.items()
            if ingredient.current_stock < required_by_ingredient[ingredient_id]
        ]
        if shortages:
            raise ConflictError(
                f"Insufficient stock for: {', '.join(sorted(shortages))}",
                code="insufficient_stock",
            )

        for ingredient_id, required_quantity in required_by_ingredient.items():
            ingredient = ingredients[ingredient_id]
            ingredient.current_stock -= required_quantity
            self.inventory.add_transaction(
                InventoryTransaction(
                    ingredient_id=ingredient_id,
                    transaction_type=InventoryTransactionType.ORDER_CONSUMPTION,
                    quantity_delta=-required_quantity,
                    reference_type="order",
                    reference_id=order.id,
                    note=f"Consumed by completed order {order.id}",
                    created_by_id=actor.id,
                )
            )

        order.inventory_deducted_at = datetime.now(UTC)
