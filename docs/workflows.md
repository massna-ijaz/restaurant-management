# Core workflows

## Order lifecycle

```text
PENDING -> PREPARING -> READY -> COMPLETED
    |           |          |
    +-----------+----------+-> CANCELLED
```

- The backend calculates all totals from current menu prices.
- Completing an order consumes the ingredients defined by each item's recipe.
- Pending, preparing, ready, and cancelled orders never deduct inventory.
- `inventory_deducted_at` protects the completion side effect from running twice.
- Completed and cancelled orders are terminal.

## Manual stock movement

- `PURCHASE`: positive quantity added to stock.
- `WASTAGE`: positive input converted to a negative stock movement.
- `ADJUSTMENT`: signed correction, with a required operational reason enforced later in the UI.
- `ORDER_CONSUMPTION` and `REVERSAL`: protected system movement types.

Stock may not become negative.

## Planned intelligence flow

Operational records -> tested analytics queries -> forecasts -> manager-only assistant -> draft recommendation -> manager approval/rejection.

The assistant will call a small allowlist of read-only functions; it will not receive arbitrary SQL access.

