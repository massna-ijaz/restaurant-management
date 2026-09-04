from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, status

from app.common.dependencies import CurrentUser, DbSession, Pagination
from app.core.exceptions import NotFoundError
from app.modules.orders.repository import OrderRepository
from app.modules.orders.schemas import OrderCreate, OrderRead, OrderStatusUpdate
from app.modules.orders.service import OrderService

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.post("", response_model=OrderRead, status_code=status.HTTP_201_CREATED)
async def create_order(data: OrderCreate, session: DbSession, user: CurrentUser) -> OrderRead:
    order = await OrderService(session).create_order(data, user)
    return OrderRead.model_validate(order)


@router.get("", response_model=list[OrderRead])
async def list_orders(
    session: DbSession, pagination: Pagination, _user: CurrentUser
) -> list[OrderRead]:
    orders = await OrderRepository(session).list(limit=pagination.limit, offset=pagination.offset)
    return [OrderRead.model_validate(order) for order in orders]


@router.get("/{order_id}", response_model=OrderRead)
async def read_order(order_id: UUID, session: DbSession, _user: CurrentUser) -> OrderRead:
    order = await OrderRepository(session).get(order_id)
    if order is None:
        raise NotFoundError("Order not found")
    return OrderRead.model_validate(order)


@router.patch("/{order_id}/status", response_model=OrderRead)
async def update_order_status(
    order_id: UUID,
    data: OrderStatusUpdate,
    session: DbSession,
    user: CurrentUser,
) -> OrderRead:
    order = await OrderService(session).update_status(order_id, data.status, user)
    return OrderRead.model_validate(order)
