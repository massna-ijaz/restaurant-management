from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Any
from uuid import UUID

from sqlalchemy import JSON, DateTime, ForeignKey, Index, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.common.enums import RecommendationCategory, RecommendationStatus
from app.core.database import Base, TimestampMixin, UUIDPrimaryKeyMixin, database_enum

if TYPE_CHECKING:
    from app.modules.auth.models import User


class Recommendation(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "recommendations"
    __table_args__ = (
        Index("ix_recommendations_status", "status"),
        Index("ix_recommendations_category", "category"),
    )

    title: Mapped[str] = mapped_column(String(200), nullable=False)
    category: Mapped[RecommendationCategory] = mapped_column(
        database_enum(RecommendationCategory, "recommendation_category"), nullable=False
    )
    evidence: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False)
    proposed_action: Mapped[str] = mapped_column(Text, nullable=False)
    expected_impact: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[RecommendationStatus] = mapped_column(
        database_enum(RecommendationStatus, "recommendation_status"),
        default=RecommendationStatus.DRAFT,
        nullable=False,
    )
    decision_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    decided_by_id: Mapped[UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    decided_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    decided_by: Mapped[User | None] = relationship()
