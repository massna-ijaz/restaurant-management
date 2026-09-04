from __future__ import annotations

from datetime import date, datetime, time
from decimal import Decimal
from typing import Sequence
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.enums import OrderStatus
from app.modules.menu.models import MenuCategory, MenuItem
from app.modules.orders.models import Order, OrderItem


class AnalyticsRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_completed_orders_aggregate(
        self, start_date: date, end_date: date
    ) -> tuple[Decimal, int]:
        start_dt = datetime.combine(start_date, time.min)
        end_dt = datetime.combine(end_date, time.max)

        query = select(
            func.coalesce(func.sum(Order.total_amount), Decimal("0")),
            func.count(Order.id),
        ).where(
            Order.status == OrderStatus.COMPLETED,
            Order.created_at >= start_dt,
            Order.created_at <= end_dt,
        )
        result = await self.session.execute(query)
        row = result.one()
        return (row[0], row[1])

    async def get_completed_order_items(
        self, start_date: date, end_date: date
    ) -> Sequence[tuple[UUID, str, str, Decimal, Decimal, int, Decimal, Decimal]]:
        start_dt = datetime.combine(start_date, time.min)
        end_dt = datetime.combine(end_date, time.max)

        query = (
            select(
                OrderItem.menu_item_id,
                OrderItem.item_name_snapshot,
                func.coalesce(MenuCategory.name, "Uncategorized"),
                OrderItem.unit_price_snapshot,
                OrderItem.unit_cost_snapshot,
                func.sum(OrderItem.quantity),
                func.sum(OrderItem.line_total),
                func.coalesce(MenuItem.packaging_cost, Decimal("0.00")),
            )
            .join(Order, Order.id == OrderItem.order_id)
            .outerjoin(MenuItem, MenuItem.id == OrderItem.menu_item_id)
            .outerjoin(MenuCategory, MenuCategory.id == MenuItem.category_id)
            .where(
                Order.status == OrderStatus.COMPLETED,
                Order.created_at >= start_dt,
                Order.created_at <= end_dt,
            )
            .group_by(
                OrderItem.menu_item_id,
                OrderItem.item_name_snapshot,
                MenuCategory.name,
                OrderItem.unit_price_snapshot,
                OrderItem.unit_cost_snapshot,
                MenuItem.packaging_cost,
            )
        )
        result = await self.session.execute(query)
        return result.all()
