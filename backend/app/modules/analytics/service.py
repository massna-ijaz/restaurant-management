from __future__ import annotations

from datetime import date
from decimal import Decimal
import statistics

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.analytics.calculations import (
    calculate_gross_profit,
    calculate_margin_percent,
    calculate_net_profit,
    classify_product,
    money,
)
from app.modules.analytics.repository import AnalyticsRepository
from app.modules.analytics.schemas import (
    FinancialOverview,
    ProductMatrixResponse,
    ProductPerformanceItem,
)
from app.modules.expenses.repository import ExpenseRepository


class AnalyticsService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.repository = AnalyticsRepository(session)
        self.expenses = ExpenseRepository(session)

    async def get_financial_overview(self, start_date: date, end_date: date) -> FinancialOverview:
        revenue, orders_count = await self.repository.get_completed_orders_aggregate(
            start_date, end_date
        )
        operating_expenses = await self.expenses.get_total_between(start_date, end_date)

        # Calculate COGS from completed order items
        items = await self.repository.get_completed_order_items(start_date, end_date)
        total_cogs = money(
            sum(
                (
                    (unit_cost + pkg_cost) * qty
                    for _, _, _, _, unit_cost, qty, _, pkg_cost in items
                ),
                start=Decimal("0.00"),
            )
        )

        gross_profit = calculate_gross_profit(revenue, total_cogs)
        net_profit = calculate_net_profit(gross_profit, operating_expenses)

        gross_margin_pct = calculate_margin_percent(gross_profit, revenue)
        net_margin_pct = calculate_margin_percent(net_profit, revenue)

        aov = money(revenue / orders_count) if orders_count > 0 else Decimal("0.00")

        return FinancialOverview(
            start_date=start_date,
            end_date=end_date,
            total_revenue=revenue,
            cogs=total_cogs,
            gross_profit=gross_profit,
            gross_margin_percent=gross_margin_pct,
            operating_expenses=operating_expenses,
            net_profit=net_profit,
            net_margin_percent=net_margin_pct,
            completed_orders_count=orders_count,
            average_order_value=aov,
        )

    async def get_product_matrix(
        self, start_date: date, end_date: date
    ) -> ProductMatrixResponse:
        raw_items = await self.repository.get_completed_order_items(start_date, end_date)
        if not raw_items:
            return ProductMatrixResponse(
                start_date=start_date,
                end_date=end_date,
                median_units_sold=0.0,
                median_margin_percent=0.0,
                items=[],
            )

        # Aggregate products by menu_item_id
        products: list[dict] = []
        for (
            menu_item_id,
            name,
            cat_name,
            unit_price,
            unit_cost,
            qty,
            line_total,
            pkg_cost,
        ) in raw_items:
            direct_cost = unit_cost + pkg_cost
            contribution_margin = money(unit_price - direct_cost)
            margin_pct = calculate_margin_percent(contribution_margin, unit_price)
            total_rev = money(line_total)
            total_cost = money(direct_cost * qty)
            total_margin = money(total_rev - total_cost)

            products.append(
                {
                    "menu_item_id": menu_item_id,
                    "name": name,
                    "category_name": cat_name,
                    "selling_price": unit_price,
                    "recipe_cost": unit_cost,
                    "packaging_cost": pkg_cost,
                    "contribution_margin": contribution_margin,
                    "margin_percent": margin_pct,
                    "units_sold": qty,
                    "total_revenue": total_rev,
                    "total_cogs": total_cost,
                    "total_margin": total_margin,
                }
            )

        # Compute median thresholds
        median_units = float(statistics.median([p["units_sold"] for p in products]))
        median_margin = float(statistics.median([float(p["margin_percent"]) for p in products]))

        performance_items: list[ProductPerformanceItem] = []
        for p in products:
            quadrant, action = classify_product(
                units=p["units_sold"],
                margin_pct=p["margin_percent"],
                median_units=median_units,
                median_margin=median_margin,
            )
            performance_items.append(
                ProductPerformanceItem(
                    menu_item_id=p["menu_item_id"],
                    name=p["name"],
                    category_name=p["category_name"],
                    selling_price=p["selling_price"],
                    recipe_cost=p["recipe_cost"],
                    packaging_cost=p["packaging_cost"],
                    contribution_margin=p["contribution_margin"],
                    margin_percent=p["margin_percent"],
                    units_sold=p["units_sold"],
                    total_revenue=p["total_revenue"],
                    total_cogs=p["total_cogs"],
                    total_margin=p["total_margin"],
                    quadrant=quadrant,
                    suggested_action=action,
                )
            )

        performance_items.sort(key=lambda x: x.total_revenue, reverse=True)

        return ProductMatrixResponse(
            start_date=start_date,
            end_date=end_date,
            median_units_sold=median_units,
            median_margin_percent=median_margin,
            items=performance_items,
        )
