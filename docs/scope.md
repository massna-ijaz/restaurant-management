# SmartDine scope

## Current MVP

- One restaurant and one shared menu.
- Two roles: manager and staff.
- Staff create orders and move them through controlled statuses.
- Manager maintains menu items, ingredients, recipes, and stock movements.
- Completing an order deducts recipe ingredients exactly once.
- Later MVP increments add expenses, reviews, analytics, forecasting, recommendations, reports, and a read-only manager assistant.

## Explicitly out of scope

- Multiple branches, franchises, and branch-specific menus.
- Customer online ordering and delivery tracking.
- Online payments.
- Payroll or full accounting.
- Automatic AI changes to prices, recipes, suppliers, or inventory.
- RAG, voice AI, multi-agent workflows, Kafka, Kubernetes, and microservices.

This boundary is intentional. New requirements should be added here before code is changed.

