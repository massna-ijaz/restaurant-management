from enum import StrEnum


class UserRole(StrEnum):
    MANAGER = "manager"
    STAFF = "staff"


class InventoryUnit(StrEnum):
    KILOGRAM = "kg"
    GRAM = "g"
    LITRE = "l"
    MILLILITRE = "ml"
    PIECE = "piece"


class InventoryTransactionType(StrEnum):
    PURCHASE = "purchase"
    ORDER_CONSUMPTION = "order_consumption"
    WASTAGE = "wastage"
    ADJUSTMENT = "adjustment"
    REVERSAL = "reversal"


class OrderStatus(StrEnum):
    PENDING = "pending"
    PREPARING = "preparing"
    READY = "ready"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class ExpenseCategory(StrEnum):
    RENT = "rent"
    SALARIES = "salaries"
    ELECTRICITY = "electricity"
    GAS = "gas"
    MARKETING = "marketing"
    PLATFORM_FEES = "platform_fees"
    MAINTENANCE = "maintenance"
    OTHER = "other"


class RecurrencePeriod(StrEnum):
    NONE = "none"
    WEEKLY = "weekly"
    MONTHLY = "monthly"


class ReviewSentiment(StrEnum):
    POSITIVE = "positive"
    NEUTRAL = "neutral"
    NEGATIVE = "negative"


class RecommendationCategory(StrEnum):
    PROMOTION = "promotion"
    BUNDLE = "bundle"
    COST_CONTROL = "cost_control"
    PRICE_REVIEW = "price_review"
    INVENTORY_REORDER = "inventory_reorder"


class RecommendationStatus(StrEnum):
    DRAFT = "draft"
    APPROVED = "approved"
    REJECTED = "rejected"
    APPLIED = "applied"
