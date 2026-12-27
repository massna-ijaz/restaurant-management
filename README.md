# Restaurant Management System with FastAPI and React

SmartDine is a management system for a single restaurant, with a FastAPI and PostgreSQL backend and a React and TypeScript frontend. Staff enter orders, managers look after the menu, recipes, stock and expenses, and a completed order takes its ingredients out of stock.

## Features

- Manager and staff accounts with JWT login
- Menu categories, menu items and a recipe for each item
- Ingredients, stock movements and low-stock alerts
- Staff orders with totals calculated on the server
- A fixed order status flow: pending, preparing, ready, completed or cancelled
- Exactly one stock deduction per order, when it becomes `completed`
- Selling price and recipe cost saved with each order
- Expenses with a summary by category
- Analytics for revenue, costs and profit, plus volume and margin per dish

Reviews, forecasting, recommendations, reports and the manager AI assistant have pages in the frontend. Their backend belongs to later milestones.

## Tech stack

- Backend: Python 3.12, FastAPI, SQLAlchemy, Alembic, PostgreSQL 17, Pydantic
- Frontend: React 19, TypeScript, Tailwind CSS, shadcn/ui, Recharts

## Repository layout

```text
restaurant-management/
|-- backend/       FastAPI API, SQLAlchemy models, Alembic migrations and tests
|-- frontend/      React app for managers, staff and public reviews
|-- docs/          Scope, workflows, data model, API map and architecture decisions
|-- compose.yaml   Local PostgreSQL database
`-- .env.example   Docker database settings
```

The backend follows the `router -> service -> repository` structure of the Haji Cafe reference project, without its franchise, branch and multi-tenant parts.

## Run locally

You need Docker Desktop, Python 3.12 or newer and Node.js 22.13 or newer. The commands below are for Windows PowerShell.

### 1. Start PostgreSQL

```powershell
git clone https://github.com/massna-ijaz/restaurant-management.git
cd restaurant-management
Copy-Item .env.example .env
docker compose up -d postgres
```

### 2. Start the backend

```powershell
cd backend
Copy-Item .env.example .env
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]" greenlet
alembic upgrade head
python -m scripts.seed_demo_data
uvicorn app.main:app --reload
```

Replace `SECRET_KEY` and `SEED_MANAGER_PASSWORD` in `backend/.env` before you seed the demo data. Then open:

- API documentation: <http://127.0.0.1:8000/docs>
- Health check: <http://127.0.0.1:8000/api/v1/health>

### 3. Start the frontend

```powershell
cd frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

### Checks

```powershell
cd backend
pytest
ruff check .
cd ../frontend
npm run lint
npm run build
```

## API

All paths start with `/api/v1`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/login` | Sign in and get a token |
| GET, POST | `/menu-items` | List or create menu items |
| GET, PUT | `/menu-items/{id}/recipe` | Read or replace a recipe |
| GET, POST | `/orders` | List or create orders |
| PATCH | `/orders/{id}/status` | Move an order to its next status |
| GET | `/inventory/low-stock` | Ingredients to reorder |
| GET, POST | `/inventory/transactions` | Stock ledger: purchases, waste and corrections |
| GET, POST | `/expenses` | List or record expenses |
| GET | `/analytics/overview` | Revenue, costs and profit |
| GET | `/analytics/products` | Volume and margin per dish |

[docs/api.md](docs/api.md) has the full outline, with the endpoints planned for later milestones.

## FAQ

### When does an order reduce the stock?

Once, when its status changes to `completed`. The `inventory_deducted_at` field stops a second deduction, and pending, preparing, ready and cancelled orders never touch the stock.

### Can it run several branches?

No. It is built for one restaurant with one menu. Branches, customer online ordering, online payments and payroll are out of scope, as [docs/scope.md](docs/scope.md) explains.

### Is the AI assistant ready?

Not in this repo. [Smart-Dine](https://github.com/massna-ijaz/Smart-Dine) is a second SmartDine project with demand forecasting, review analysis and an AI assistant for managers.

### Do the tests need PostgreSQL?

No. The 17 backend tests run on an in-memory SQLite database, so `pytest` works without Docker.

## Author

[Massna Ijaz](https://github.com/massna-ijaz), Machine Learning Engineer and Computer Vision Researcher. Portfolio: [massna-ijaz-portfolio.vercel.app](https://massna-ijaz-portfolio.vercel.app)
