# SmartDine frontend

This is the SmartDine web interface for one restaurant. It uses React, TypeScript, an App Router-compatible structure, Tailwind CSS, and shadcn components.

## Route groups

```text
app/
|-- (auth)/login/
|-- (public)/review/[token]/
|-- (staff)/orders/
|   `-- new/
`-- (manager)/
    |-- dashboard/
    |-- menu/
    |-- recipes/
    |-- inventory/
    |-- expenses/
    |-- reviews/
    |-- forecasting/
    |-- assistant/
    |-- recommendations/
    |-- reports/
    `-- settings/
```

The dashboard and navigation shell are ready. Module pages are intentionally lightweight until each backend API is connected.

## Run locally

```powershell
Copy-Item .env.example .env.local
npm install
npm run dev
```

Checks:

```powershell
npm run lint
npm run build
```

All backend requests should go through `lib/api/client.ts`. Keep business rules in the FastAPI backend, not in browser components.
