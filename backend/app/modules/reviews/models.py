from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Any
from uuid import UUID

from sqlalchemy import (
    JSON,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.common.enums import ReviewSentiment
from app.core.database import Base, TimestampMixin, UUIDPrimaryKeyMixin, database_enum

if TYPE_CHECKING:
    from app.modules.orders.models import Order


class ReviewToken(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "review_tokens"

    token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    order_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("orders.id", ondelete="CASCADE"), nullable=False
    )
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    is_used: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    order: Mapped[Order] = relationship()


class Review(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "reviews"
    __table_args__ = (
        CheckConstraint("rating >= 1 AND rating <= 5", name="review_rating_range"),
        Index("ix_reviews_rating", "rating"),
        Index("ix_reviews_sentiment", "sentiment"),
    )

    order_id: Mapped[UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("orders.id", ondelete="SET NULL"), nullable=True
    )
    token_id: Mapped[UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("review_tokens.id", ondelete="SET NULL"), nullable=True
    )
    rating: Mapped[int] = mapped_column(Integer, nullable=False)
    comment: Mapped[str] = mapped_column(Text, nullable=False)
    sentiment: Mapped[ReviewSentiment] = mapped_column(
        database_enum(ReviewSentiment, "review_sentiment"), nullable=False
    )
    aspects: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)

    order: Mapped[Order | None] = relationship()
    token: Mapped[ReviewToken | None] = relationship()
