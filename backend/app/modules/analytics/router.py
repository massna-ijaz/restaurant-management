from __future__ import annotations

from datetime import date
from typing import Annotated

from fastapi import APIRouter, Query

from app.common.dependencies import DbSession, ManagerUser
from app.modules.analytics.schemas import FinancialOverview, ProductMatrixResponse
from app.modules.analytics.service import AnalyticsService

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/overview", response_model=FinancialOverview)
async def get_financial_overview(
    session: DbSession,
    _manager: ManagerUser,
    start_date: Annotated[date, Query()],
    end_date: Annotated[date, Query()],
) -> FinancialOverview:
    return await AnalyticsService(session).get_financial_overview(start_date, end_date)


@router.get("/products", response_model=ProductMatrixResponse)
async def get_product_matrix(
    session: DbSession,
    _manager: ManagerUser,
    start_date: Annotated[date, Query()],
    end_date: Annotated[date, Query()],
) -> ProductMatrixResponse:
    return await AnalyticsService(session).get_product_matrix(start_date, end_date)
