# FinTwin — Your Financial Future, Simulated.

FinTwin is a financial digital-twin prototype for understanding recorded income, expenses, cash, assets, liabilities, goals and conditional financial scenarios. It is a modular monolith: React + TypeScript + Vite frontend, FastAPI + SQLAlchemy 2 backend, Alembic migrations and PostgreSQL (SQLite is available only as an explicitly enabled local development option).

> FinTwin is an educational decision-support prototype, not a regulated financial advisory service. Projections are conditional scenarios, not predictions.

## Phase 1 functionality in this build

- User-scoped CRUD for profiles, accounts, recurring and one-time income, expenses, assets, liabilities and goals.
- Decimal-based backend metrics with explicit data-completeness confirmations. Unknown values remain `null`, not silently converted to zero.
- Dashboard metrics and a recent activity feed backed by dated transactions and newly created financial records.
- Dated transaction ledger UI and API: create, list with pagination, update and delete; optional account association and recurring classification.
- Deterministic Insights rules for negative cash flow, low savings rate, high debt-payment burden, emergency-fund coverage, goal over-allocation, snapshot-to-snapshot expense/savings changes and goal deadline risk.
- Financial Autopsy: create and list persisted snapshots, compare two snapshots, compare net-worth/cash-flow metrics and recorded goal progress.
- Goal contribution collision analysis with transparent priority allocation. This is a first-pass rule, not an optimizer.
- Baseline-isolated What-If simulation, saved/reopened/deleted scenarios and configurable stress tests.
- Registration and login with scrypt password hashing, expiring JWT access tokens, production bearer-token authentication and a simple in-process authentication rate limiter.
- Explicit development mode retained for local compatibility. It uses `X-User-ID` and is not secure authentication.

## Architecture and folder structure

```text
FinTwin/
├── src/
│   ├── components/       # Dashboard, data manager, goal and chart components
│   ├── context/          # Financial API state
│   ├── lib/              # API client and frontend display helpers
│   ├── pages/            # Overview, Goals, What-If, Stress, Insights, Autopsy, Settings, Auth
│   └── types.ts
├── backend/
│   ├── app/
│   │   ├── api/          # API package namespace
│   │   ├── core/         # Settings and password/JWT security
│   │   ├── db/           # SQLAlchemy engine/session
│   │   ├── engines/      # Financial, goal, collision, simulation, stress calculations
│   │   ├── main.py       # FastAPI routes and dependency wiring
│   │   ├── models.py     # SQLAlchemy models
│   │   └── schemas.py    # Pydantic request/response validation
│   ├── alembic/versions/ # Versioned schema migrations
│   ├── tests/            # API and calculation tests
│   └── requirements.txt
├── .env.example
└── package.json
```

## Requirements

- Node.js 20+ and npm
- Python 3.11+
- PostgreSQL 15+ recommended for shared or deployed environments

## Backend installation and startup — Windows PowerShell

Open Terminal 1 in the extracted `FinTwin` folder:

```powershell
cd .\backend
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` before starting the API.

### PostgreSQL (recommended)

```env
DATABASE_URL=postgresql+psycopg://fintwin:YOUR_PASSWORD@localhost:5432/fintwin
ALLOW_SQLITE_FALLBACK=false
AUTH_MODE=development
DEV_USER_ID=local-user
JWT_SECRET=replace-this-with-a-unique-random-secret-at-least-32-characters
ACCESS_TOKEN_MINUTES=30
CORS_ORIGINS=http://localhost:5173
```

Create the database and role in PostgreSQL first. Then run:

```powershell
alembic upgrade head
alembic current
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Explicit SQLite local development option

If PostgreSQL is not installed, set the following in `backend/.env`:

```env
DATABASE_URL=sqlite:///./fintwin-dev.db
ALLOW_SQLITE_FALLBACK=true
AUTH_MODE=development
DEV_USER_ID=local-user
```

Then run the same migration and Uvicorn commands. SQLite is for local development only. `/health` reports the active database engine.

- API base: `http://localhost:8000/api/v1`
- Swagger docs: `http://localhost:8000/docs`
- Health: `http://localhost:8000/health`

## Frontend installation and startup — Windows PowerShell

Open Terminal 2 in the extracted `FinTwin` folder:

```powershell
Copy-Item .env.example .env
npm ci
npm run typecheck
npm run lint
npm run build
npm run dev -- --host 0.0.0.0
```

Open `http://localhost:5173`.

Root `.env` settings:

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_AUTH_MODE=development
```

For a production-auth frontend build, set `VITE_AUTH_MODE=production`. The auth screen then uses `/auth/register` and `/auth/login`; the access token is held in session storage and sent as a bearer token. This frontend setting must match backend `AUTH_MODE=production`.

## Authentication and security modes

### Development (default for local setup)

`AUTH_MODE=development` enables the legacy `X-User-ID` selector so the existing prototype can be tested without signing in. It is intentionally not a secure identity system. Never expose this mode to untrusted users or the public internet.

### Production-auth mode

Set backend `AUTH_MODE=production`, configure a unique random `JWT_SECRET` (at least 32 characters), and set frontend `VITE_AUTH_MODE=production`. Production mode ignores `X-User-ID` and requires a valid, unexpired bearer token. Passwords are stored as scrypt hashes, never plaintext. Authentication endpoints apply a process-local limit of 10 attempts per minute per endpoint/email key.

The current auth implementation is a first production-auth foundation, not a complete enterprise identity service. It does not yet include email verification, password reset/recovery, refresh-token rotation, multi-factor authentication, distributed rate limiting, security event audit trails, CSRF strategy for cookie-based sessions, or external penetration testing. Use HTTPS, a managed secrets store, secure backups, monitoring and an independent security review before deployment.

## API endpoint overview

All application routes are under `/api/v1`.

| Area | Endpoints |
|---|---|
| Authentication | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Profile | `GET /profile`, `PUT /profile` |
| Financial records | CRUD `/accounts`, `/incomes`, `/expenses`, `/assets`, `/liabilities`, `/goals` |
| Ledger | `GET /transactions?page=1&page_size=20`, `POST /transactions`, `PUT /transactions/{id}`, `DELETE /transactions/{id}` |
| Dashboard | `GET /dashboard`, `GET /cashflow`, `GET /net-worth` |
| Goal intelligence | `GET /goals/analysis` |
| Simulations | `POST /simulate`, CRUD saved `/scenarios` |
| Stress tests | `POST /stress-test` |
| Insights | `GET /insights` |
| History | `POST /snapshots`, `GET /snapshots`, `GET /snapshots/compare?first_id=1&second_id=2` |

Swagger documentation at `/docs` lists request schemas and response models.

## Database and migrations

The migration chain is versioned through `0005_updated_timestamps`:

```powershell
cd .\backend
.\.venv\Scripts\Activate.ps1
alembic upgrade head
alembic current
```

For a new database, run migrations before starting the API. Do not use `Base.metadata.create_all()` as a substitute for migrations in deployed environments. Back up the database before applying schema changes.

## Test commands

From `backend` with the virtual environment active:

```powershell
$env:DATABASE_URL="sqlite:///./fintwin-test.db"
$env:ALLOW_SQLITE_FALLBACK="true"
$env:PYTHONPATH="."
pytest -q
```

Frontend checks:

```powershell
npm ci
npm run typecheck
npm run lint
npm run build
```

## Calculation assumptions

- Recurring income contributes to monthly income. One-time income is reported separately and is not silently treated as recurring monthly income.
- Expense records represent monthly expenses. Fixed and variable totals are derived from their record classifications.
- Monthly savings = recurring monthly income − monthly expenses − monthly debt payments.
- Net worth = account balances + separately recorded assets − liabilities. Do not enter the same asset twice.
- Debt-payment-to-income = monthly debt payments ÷ recurring monthly income. It is a payment-burden ratio, not a credit score.
- Emergency fund coverage is calculated from a specifically designated emergency-fund account or explicitly recorded profile amount; it is not inferred from all bank balances.
- Dated ledger transactions are historical activity records. They are not automatically added to recurring income/expense totals, preventing recurring entries and ledger entries from being counted twice. A transaction-to-recurring-record reconciliation workflow remains future work.
- Goal allocations follow numeric priority (1 is highest), then record ID. The application never silently changes user allocations.
- What-If assumes stable monthly values over 12 months and excludes investment returns, taxes, inflation and asset-price changes. A major purchase is modeled as a one-time net-worth reduction.
- Stress tests are conditional scenarios. They assume a constant shock for the configured duration and exclude illiquid assets, insurance reimbursements, taxes and borrowing.
- Snapshot comparisons show differences between stored snapshots. They do not infer causal explanations for financial changes.

## Verified status for this delivery

Backend verification completed in the current build environment:

- `PYTHONPATH=. python -m pytest -q`: **22 tests passed** (includes CRUD, tenant isolation, calculations, auth, ledger, insights, scenario persistence and snapshot goal-progress comparison).
- Fresh SQLite migration: **`alembic upgrade head` succeeded**, current revision `0005_updated_timestamps`.
- Python source compilation: passed for the backend modules.

Frontend verification limitation:

- All 30 TypeScript/TSX source files passed TypeScript syntax transpilation with zero syntax diagnostics. `npm ci` did not complete because the package registry request timed out; offline installation also failed because the npm cache lacked a required package. Consequently full TypeScript typecheck, ESLint and Vite production build could not be executed here. They must be run in an environment with npm registry access.
- Automated browser tests and PostgreSQL integration tests have not been run.

## Known remaining work / Phase 2

- Full transaction-to-recurring-income/expense reconciliation and transaction-derived historical monthly reports.
- Dashboard historical charts using ledger/snapshot series, with robust empty states.
- Complete browser-based end-to-end workflows and accessibility review.
- PostgreSQL integration, backup/restore and concurrency testing.
- Distributed rate limiting, email verification, password recovery, refresh-token rotation, MFA and audit logging.
- Rich goal dependency graphs and a true constrained allocation optimizer.
- Asset valuation history, forecast-versus-actual tracking, tax/inflation/return assumptions and bank data imports.
- Operational monitoring, deployment hardening and external security review.

FinTwin must not be represented as production-ready until these limitations are addressed and independently verified.

## V1 decision intelligence additions

The backend now exposes deterministic, explicitly hypothetical decision calculations:

- `POST /api/v1/decisions` and `GET /api/v1/decisions` — save and retrieve user-owned decision comparisons.
- `POST /api/v1/decision-lab/compare` — compare 1–600 month alternatives using one-time cost, monthly impact and optional investment assumptions.
- `POST /api/v1/futures` — deterministic month-by-month optimistic, expected and conservative projections (or user-supplied scenarios), capped at 600 months.
- `POST /api/v1/domino` — calculate cash-flow and reserve effects from an income/expense shock.
- `POST /api/v1/recovery` — compare expense reduction, additional income and debt-payment reduction assumptions without changing records.
- `GET /api/v1/transactions/summary?months=12` — month/category totals from dated ledger records only.
- `POST /api/v1/transactions/import/preview` and `POST /api/v1/transactions/import` — validate CSV before import; duplicate rows are skipped. Required CSV columns: `transaction_date,amount,transaction_type,category,description`.

The React navigation includes a Decision Lab for side-by-side comparison. Calculations require a confirmed financial baseline and return a conflict when required data is unknown. These projections are simplified scenarios, not guaranteed outcomes or regulated financial advice.

### Windows PowerShell clean setup

```powershell
# Terminal 1 — backend
cd .\FinTwin\backend
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
# For a simple local run, set DATABASE_URL=sqlite:///./fintwin.db and ALLOW_SQLITE_FALLBACK=true in .env
alembic upgrade head
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

# Terminal 2 — frontend
cd .\FinTwin
npm ci
Copy-Item .env.example .env
npm run typecheck
npm run lint
npm run build
npm run dev
```

For PostgreSQL, create the database and role first, set `DATABASE_URL` to a PostgreSQL URL and keep `ALLOW_SQLITE_FALLBACK=false`. Production deployments must set `AUTH_MODE=production` and a unique random `JWT_SECRET` of at least 32 characters. Development mode deliberately permits the local `X-User-ID` header and must not be exposed publicly.

### Verification status for this delivery

Backend verification performed in the build environment: `PYTHONPATH=. python -m pytest -q` (22 tests passed), Alembic `upgrade head` against a fresh SQLite database, and FastAPI `/health` smoke test. Frontend dependency installation (`npm ci`) did not complete within the available execution window, so TypeScript, ESLint and Vite production build could not be verified here. PostgreSQL integration, browser end-to-end testing, email delivery, refresh-token rotation, password recovery, email verification, external AI providers, and production security review remain unverified/not implemented. No email or AI provider is claimed to be configured.

## UI/UX refresh and delivery verification

The frontend presentation has been refreshed with the navy/obsidian and violet/blue visual system from the redesign reference. The existing page components, navigation identifiers, financial context, API client, request/response contracts, calculations and backend source remain the source of truth. The dashboard navigation now groups the same workspaces, supports a collapsible desktop sidebar and exposes every existing workspace through the mobile navigation drawer. The chart and score visual accents use the updated palette.

Verification performed for this UI refresh:

- Backend test suite: **22 passed** (`PYTHONPATH=. python -m pytest tests -q` from `backend/`).
- Frontend TypeScript/TSX syntax transpilation: **31 files, 0 syntax diagnostics**. This is a syntax-only check, not a full TypeScript type-check.
- `node --check tailwind.config.js`: passed.
- HTML structure and CSS brace-balance checks: passed.
- Full frontend type-check and Vite production build: **not completed**. The environment could not resolve the npm registry, `npm ci` timed out, the available `node_modules` directory was incomplete, `npm run typecheck` reported missing type-definition packages (TS2688), and `npm run build` could not find the Vite executable and `npm run lint` could not find ESLint. Run `npm ci`, `npm run typecheck`, `npm run lint`, and `npm run build` in an environment with npm registry access before deployment.
- No backend source, database migrations, financial calculations, API contracts, authentication, or integration code was modified for this UI refresh.
