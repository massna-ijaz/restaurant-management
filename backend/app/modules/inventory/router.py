from __future__ import annotations

from fastapi import APIRouter, status

from app.common.dependencies import CurrentUser, DbSession, ManagerUser, Pagination
from app.modules.inventory.repository import InventoryRepository
from app.modules.inventory.schemas import (
    IngredientCreate,
    IngredientRead,
    InventoryTransactionRead,
    ManualStockMovementCreate,
    StockMovementResult,
)
from app.modules.inventory.service import InventoryService

router = APIRouter(tags=["Inventory"])


@router.get("/ingredients", response_model=list[IngredientRead])
@router.get("/inventory/items", response_model=list[IngredientRead])
async def list_ingredients(
    session: DbSession, pagination: Pagination, _user: CurrentUser
) -> list[IngredientRead]:
    ingredients = await InventoryRepository(session).list_ingredients(
        limit=pagination.limit, offset=pagination.offset
    )
    return [IngredientRead.model_validate(ingredient) for ingredient in ingredients]


@router.get("/inventory/low-stock", response_model=list[IngredientRead])
async def list_low_stock(session: DbSession, _user: CurrentUser) -> list[IngredientRead]:
    ingredients = await InventoryRepository(session).list_low_stock()
    return [IngredientRead.model_validate(ingredient) for ingredient in ingredients]


@router.post("/ingredients", response_model=IngredientRead, status_code=status.HTTP_201_CREATED)
async def create_ingredient(
    data: IngredientCreate, session: DbSession, manager: ManagerUser
) -> IngredientRead:
    ingredient = await InventoryService(session).create_ingredient(data, manager)
    return IngredientRead.model_validate(ingredient)


@router.post(
    "/inventory/transactions",
    response_model=StockMovementResult,
    status_code=status.HTTP_201_CREATED,
)
async def create_stock_movement(
    data: ManualStockMovementCreate, session: DbSession, user: CurrentUser
) -> StockMovementResult:
    ingredient, transaction = await InventoryService(session).apply_manual_movement(data, user)
    return StockMovementResult(
        ingredient=IngredientRead.model_validate(ingredient),
        transaction=InventoryTransactionRead.model_validate(transaction),
    )


@router.get("/inventory/transactions", response_model=list[InventoryTransactionRead])
async def list_stock_movements(
    session: DbSession, pagination: Pagination, _manager: ManagerUser
) -> list[InventoryTransactionRead]:
    transactions = await InventoryRepository(session).list_transactions(
        limit=pagination.limit, offset=pagination.offset
    )
    return [InventoryTransactionRead.model_validate(transaction) for transaction in transactions]
