from decimal import Decimal

import pytest

from app.common.enums import OrderStatus
from app.core.exceptions import InvalidTransitionError
from app.modules.orders.service import ensure_transition_allowed, money


@pytest.mark.parametrize(
    ("current", "target"),
    [
        (OrderStatus.PENDING, OrderStatus.PREPARING),
        (OrderStatus.PREPARING, OrderStatus.READY),
        (OrderStatus.READY, OrderStatus.COMPLETED),
        (OrderStatus.PENDING, OrderStatus.CANCELLED),
        (OrderStatus.READY, OrderStatus.READY),
    ],
)
def test_valid_order_transitions(current: OrderStatus, target: OrderStatus) -> None:
    ensure_transition_allowed(current, target)


@pytest.mark.parametrize(
    ("current", "target"),
    [
        (OrderStatus.PENDING, OrderStatus.COMPLETED),
        (OrderStatus.COMPLETED, OrderStatus.CANCELLED),
        (OrderStatus.CANCELLED, OrderStatus.PENDING),
    ],
)
def test_invalid_order_transitions(current: OrderStatus, target: OrderStatus) -> None:
    with pytest.raises(InvalidTransitionError):
        ensure_transition_allowed(current, target)


def test_money_uses_half_up_rounding() -> None:
    assert money(Decimal("12.345")) == Decimal("12.35")
