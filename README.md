# SmartDine AI Restaurant Management System

SmartDine is a structured, single-restaurant management system for daily operations and manager decision support. It intentionally keeps the clean `router -> service -> repository` idea from the Haji Cafe reference while leaving out franchise, branch, and multi-tenant complexity.

## Repository layout

```text
Smart Resturant/
|-- backend/       FastAPI API, SQLAlchemy models, Alembic migrations, and tests
|-- frontend/      React App Router interface for manager, staff, and public reviews
|-- docs/          Scope, workflows, data model, API map, and architecture decisions
|-- compose.yaml   Local PostgreSQL database
|-- .env.example   Docker database settings
`-- README.md      Project setup and milestone guide
```

## What is ready

- Manager/staff authentication foundation
- Menu categories and menu items
- Ingredients, recipes, and inventory movements
- Staff-created orders with server-calculated totals
- Controlled order status flow
- Exactly-once stock deduction when an order becomes `completed`
- Historical selling-price and recipe-cost snapshots
- Initial database migration and demo seed script
- Responsive frontend shell and routes for all planned SmartDine modules
- Starter backend tests plus frontend lint/build checks

Expenses, reviews, analytics, forecasting, recommendations, reports, and the grounded manager AI are represented in the product structure, but their backend implementation belongs to later milestones.

## 1. Start PostgreSQL

Requirements: Docker Desktop.

```powershell
Copy-Item .env.example .env
docker compose up -d postgres
```

## 2. Start the backend

Requirements: Python 3.12+.

```powershell
cd backend
Copy-Item .env.example .env
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"
alembic upgrade head
python -m scripts.seed_demo_data
uvicorn app.main:app --reload
```

Replace `SECRET_KEY` and `SEED_MANAGER_PASSWORD` in `backend/.env` before seeding. Then open:

- API documentation: <http://127.0.0.1:8000/docs>
- Health check: <http://127.0.0.1:8000/api/v1/health>

Backend checks:

```powershell
pytest
ruff check .
```

## 3. Start the frontend

Requirements: Node.js 22.13+.

```powershell
cd frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

Frontend checks:

```powershell
npm run lint
npm run build
```

## Recommended next milestone

Connect one complete vertical slice before expanding the product:

1. Login as manager or staff.
2. Create ingredients and stock receipts.
3. Create a menu item and its recipe.
4. Enter an order and move it through its allowed statuses.
5. Confirm inventory is deducted once, only on completion.
6. Display the real result in the frontend order and inventory pages.

Read [docs/scope.md](docs/scope.md) before adding features. The AI assistant should start only after operational data and approved analytics queries are stable and tested.
