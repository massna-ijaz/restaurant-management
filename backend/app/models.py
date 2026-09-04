"""Central model registry used by SQLAlchemy and Alembic.

Keep every mapped class imported here so relationship names and migration metadata are complete.
"""

from app.modules.audit.models import AuditLog
from app.modules.auth.models import User
from app.modules.expenses.models import Expense
from app.modules.forecasting.models import ForecastResult, ForecastRun
from app.modules.inventory.models import Ingredient, InventoryTransaction
from app.modules.menu.models import MenuCategory, MenuItem
from app.modules.orders.models import Order, OrderItem, OrderItemIngredientSnapshot
from app.modules.recipes.models import RecipeItem
from app.modules.recommendations.models import Recommendation
from app.modules.reviews.models import Review, ReviewToken

__all__ = [
    "AuditLog",
    "Expense",
    "ForecastResult",
    "ForecastRun",
    "Ingredient",
    "InventoryTransaction",
    "MenuCategory",
    "MenuItem",
    "Order",
    "OrderItem",
    "OrderItemIngredientSnapshot",
    "RecipeItem",
    "Recommendation",
    "Review",
    "ReviewToken",
    "User",
]
