# SmartDine AI initial ERD

This ERD is the starting model. Exact columns and constraints belong in migrations; the diagram describes ownership and relationships.

```mermaid
erDiagram
    BUSINESS_PROFILE ||--o{ USERS : authorizes
    BUSINESS_PROFILE ||--o{ MENU_CATEGORIES : owns
    BUSINESS_PROFILE ||--o{ INGREDIENTS : stocks
    BUSINESS_PROFILE ||--o{ ORDERS : records
    BUSINESS_PROFILE ||--o{ EXPENSES : incurs

    MENU_CATEGORIES ||--o{ MENU_ITEMS : contains
    MENU_ITEMS ||--o{ RECIPE_ITEMS : requires
    INGREDIENTS ||--o{ RECIPE_ITEMS : used_by

    USERS ||--o{ ORDERS : creates
    ORDERS ||--|{ ORDER_ITEMS : contains
    MENU_ITEMS ||--o{ ORDER_ITEMS : snapshots

    INGREDIENTS ||--o{ INVENTORY_TRANSACTIONS : ledger
    ORDERS ||--o{ INVENTORY_TRANSACTIONS : causes
    USERS ||--o{ INVENTORY_TRANSACTIONS : records

    ORDERS ||--o| REVIEW_TOKENS : invites
    ORDERS ||--o| REVIEWS : receives
    MENU_ITEMS ||--o{ REVIEWS : mentions

    FORECAST_RUNS ||--|{ FORECAST_RESULTS : produces
    MENU_ITEMS ||--o{ FORECAST_RESULTS : targets

    USERS ||--o{ RECOMMENDATIONS : reviews
    RECOMMENDATIONS ||--o{ AUDIT_LOGS : audited_by
    USERS ||--o{ AUDIT_LOGS : acts
```

## Important persistence rules

- Money uses PostgreSQL `NUMERIC`, never floating point.
- Ingredient quantities use a defined base unit and decimal precision.
- `ORDER_ITEMS` retain item-name, selling-price, discount, and cost snapshots.
- `INVENTORY_TRANSACTIONS` are immutable ledger entries.
- Order completion and inventory posting happen in one database transaction.
- A uniqueness rule or completion marker prevents duplicate order-consumption postings.
- Menu items referenced by history are deactivated instead of deleted.
- Public review tokens are random, expiring, stored as hashes, and reveal no order details.

