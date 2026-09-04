# Architecture

SmartDine uses a modular monolith: one FastAPI backend, one PostgreSQL database, and one React App Router frontend.

Each backend feature follows the same flow:

```text
router -> service -> repository -> PostgreSQL
```

- `router.py` owns HTTP input/output and authorization dependencies.
- `service.py` owns business rules and transaction boundaries.
- `repository.py` owns database queries.
- `models.py` owns SQLAlchemy persistence models.
- `schemas.py` owns validated API contracts.

Shared configuration, database setup, security, errors, enums, and dependencies live outside feature modules under `app/core` and `app/common`.

## Database authority

Alembic migrations are the schema source of truth. Application startup must never silently create or alter production tables.

## Money and history

Money uses fixed-precision decimal columns. Order items retain item name, selling price, and recipe-cost snapshots so later menu or ingredient changes cannot rewrite historical reporting.

## Inventory authority

`ingredients.current_stock` is the current balance. Every change must also create an immutable `inventory_transactions` row in the same database transaction. Corrections use adjustment or reversal movements instead of deleting history.
