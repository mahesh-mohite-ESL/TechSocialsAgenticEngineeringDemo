# VoltShop Demo

Fictional electronics store used in a Claude Code workshop. React + TypeScript storefront in `frontend/`,
FastAPI + SQLModel + SQLite API in `backend/`. Requirements live in `docs/PRD.md` (IDs FR-01 to FR-12,
NFR-01 to NFR-05).

## Commands (run from the repo root)

- `npm run setup`: install everything and load the demo data
- `npm run dev`: API on http://127.0.0.1:8000, storefront on http://localhost:5173
- `npm test`: all tests. `npm run test:backend` (pytest) or `npm run test:frontend` (Vitest) for one side
- `npm run lint`: Ruff, TypeScript and Prettier checks
- `npm run db:reset`: reload the demo data

Python runs from the venv: `backend/.venv/bin/python` (macOS/Linux) or `backend\.venv\Scripts\python.exe`
(Windows). Never install packages globally.

## Rules

- Money is always whole paise in an `int`. Never use floats for money. Format with `formatPrice` in the
  frontend.
- Business rules go in `backend/app/services/`. Routers in `backend/app/routers/` stay thin.
- Prices and totals are calculated on the server, never taken from the client.
- Cart, checkout and order endpoints depend on `get_current_user`; admin endpoints on `require_admin`.
  Shoppers only ever see their own cart and orders.
- Every requirement in `docs/PRD.md` needs a test for each acceptance criterion: pytest in
  `backend/tests/` (use the fixtures in `conftest.py`), Vitest next to the component.
- `npm test` and `npm run lint` must pass before any commit. Never weaken or delete a test to make it pass.
- Don't edit `backend/.env`, the seed data or the database file.
- Frontend: all API calls go through `src/api/client.ts`. Every input has a label; errors use
  `role="alert"`.

## Demo accounts

`alice@voltshop.test` and `bob@voltshop.test` (shoppers), `admin@voltshop.test` (admin). Password: `demo1234`.
