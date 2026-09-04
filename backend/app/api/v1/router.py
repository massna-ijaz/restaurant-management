from fastapi import APIRouter

from app.api.v1.health import router as health_router
from app.modules.analytics.router import router as analytics_router
from app.modules.auth.router import router as auth_router
from app.modules.expenses.router import router as expenses_router
from app.modules.inventory.router import router as inventory_router
from app.modules.menu.router import router as menu_router
from app.modules.orders.router import router as orders_router
from app.modules.recipes.router import router as recipes_router

api_router = APIRouter()
api_router.include_router(health_router)
api_router.include_router(auth_router)
api_router.include_router(menu_router)
api_router.include_router(recipes_router)
api_router.include_router(inventory_router)
api_router.include_router(orders_router)
api_router.include_router(expenses_router)
api_router.include_router(analytics_router)
