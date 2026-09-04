# Architecture decisions

## ADR-001: Modular monolith monorepo

**Status:** Accepted

Use one repository containing one frontend, one backend, and shared documentation. Backend capabilities are separated by feature module but deployed as one FastAPI application. Microservices are unnecessary for a single restaurant and a twelve-week academic project.

## ADR-002: Next-style React frontend and FastAPI backend

**Status:** Accepted

The web interface uses a typed React stack with route groups for public, staff, and manager surfaces. FastAPI owns validation, authorization, business calculations, operational writes, analytics tools, and AI tool boundaries.

## ADR-003: PostgreSQL with SQLAlchemy and Alembic

**Status:** Accepted

PostgreSQL is the operational database. SQLAlchemy is the Python data layer and Alembic is the only migration/schema source of truth. A managed PostgreSQL provider such as Supabase may host the database, but the frontend does not write directly to operational tables.

## ADR-004: Inventory posts on completion

**Status:** Accepted

An order deducts recipe quantities exactly once when it becomes `COMPLETED`, matching the approved proposal. Pending and cancelled orders do not permanently reduce stock. Corrections use reversals or adjustments.

## ADR-005: Deterministic finance

**Status:** Accepted

SQL and backend services calculate prices, revenue, costs, margins, expenses, and profit. The language model may explain returned values but may not invent or independently calculate authoritative totals.

## ADR-006: Controlled manager AI

**Status:** Accepted

AI access is manager-only and read-only in the MVP. It calls a small whitelist of typed analytics functions, cannot execute arbitrary SQL, treats reviews as untrusted data, and states its evidence, date range, assumptions, and limitations.

## ADR-007: Recommendations remain drafts

**Status:** Accepted

Recommendation approval is a human decision record, not permission for automatic mutation. Applying approved operational changes is deferred until separate, explicit workflows and safeguards exist.

## ADR-008: Authentication provider

**Status:** Proposed - choose before implementing login

Use exactly one authentication authority:

1. Supabase Auth, with FastAPI verifying its signed token and roles stored in the application database; or
2. FastAPI-managed credentials with short-lived access tokens and secure refresh/session handling.

Do not implement both. Until the choice is made, protected routers expose dependency placeholders only and no production credential flow is claimed.

