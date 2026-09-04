from __future__ import annotations

from decimal import ROUND_HALF_UP, Decimal
import statistics

from app.modules.analytics.schemas import MatrixQuadrant

MONEY_PLACES = Decimal("0.01")


def money(value: Decimal) -> Decimal:
    return value.quantize(MONEY_PLACES, rounding=ROUND_HALF_UP)


def calculate_gross_profit(revenue: Decimal, cogs: Decimal) -> Decimal:
    return money(revenue - cogs)


def calculate_net_profit(gross_profit: Decimal, operating_expenses: Decimal) -> Decimal:
    return money(gross_profit - operating_expenses)


def calculate_margin_percent(numerator: Decimal, denominator: Decimal) -> Decimal:
    if denominator <= Decimal("0"):
        return Decimal("0.00")
    return money((numerator / denominator) * Decimal("100"))


def classify_product(
    units: int,
    margin_pct: Decimal,
    median_units: float,
    median_margin: float,
) -> tuple[MatrixQuadrant, str]:
    is_high_volume = float(units) >= median_units
    is_high_margin = float(margin_pct) >= median_margin

    if is_high_volume and is_high_margin:
        return (
            MatrixQuadrant.STARS,
            "Protect quality, ensure ingredient stock availability, and maintain high standards.",
        )
    elif is_high_volume and not is_high_margin:
        return (
            MatrixQuadrant.PLOWHORSES,
            "Review portion size, renegotiate supplier ingredient cost, or test a moderate price increase.",
        )
    elif not is_high_volume and is_high_margin:
        return (
            MatrixQuadrant.PUZZLES,
            "Test meal bundles, improve menu placement, or run a targeted promotion to increase awareness.",
        )
    else:
        return (
            MatrixQuadrant.DOGS,
            "Improve recipe appeal, reprice, simplify ingredients, or consider phasing out.",
        )
