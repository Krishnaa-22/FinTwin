# FinTwin API

FastAPI + SQLAlchemy 2 modular-monolith backend. PostgreSQL is recommended; SQLite is an explicitly enabled local-development option only.

## Windows PowerShell

```powershell
cd .\backend
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
# Configure DATABASE_URL and ALLOW_SQLITE_FALLBACK in .env
alembic upgrade head
alembic current
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Swagger: http://localhost:8000/docs
Health: http://localhost:8000/health

## Configuration

- `DATABASE_URL`: PostgreSQL DSN or local SQLite DSN.
- `ALLOW_SQLITE_FALLBACK`: must be explicitly `true` for SQLite.
- `AUTH_MODE=development`: allows local `X-User-ID` selection; never expose publicly.
- `AUTH_MODE=production`: requires a bearer JWT. Set a unique `JWT_SECRET` of at least 32 characters; application startup rejects the placeholder secret.
- `ACCESS_TOKEN_MINUTES`: JWT access-token lifetime.
- `CORS_ORIGINS`: comma-separated allowed frontend origins.

Production authentication includes registration/login, scrypt password hashing, signed expiring JWT access tokens and a process-local auth-attempt limit. Email verification, password recovery, refresh-token rotation, MFA, distributed rate limiting, security audit trails and independent security review remain deployment requirements.

## Data completeness and calculations

Profile completeness flags cover income, expenses, accounts, assets and liabilities. Unconfirmed collections produce `null` derived metrics; a confirmed empty collection is treated as zero. Simulation and stress endpoints return HTTP 409 until their required baseline categories are confirmed. Money is stored as SQL `NUMERIC` and calculations use Python `Decimal`.

## API groups

- `/api/v1/auth/*`: registration, login and authenticated identity.
- `/api/v1/profile`: profile and completeness flags.
- CRUD `/accounts`, `/incomes`, `/expenses`, `/assets`, `/liabilities`, `/goals`.
- `/api/v1/transactions`: dated ledger with pagination and CRUD.
- `/api/v1/dashboard`, `/cashflow`, `/net-worth`.
- `/api/v1/goals/analysis`, `/simulate`, `/stress-test`.
- `/api/v1/scenarios`: saved simulation scenarios.
- `/api/v1/insights`: deterministic rules with evidence.
- `/api/v1/snapshots` and `/snapshots/compare`: historical snapshots and comparisons.

Dated transactions are not automatically added to recurring financial totals. This deliberate separation avoids double counting; transaction reconciliation and transaction-derived period reporting are future work.

## Tests

```powershell
$env:DATABASE_URL="sqlite:///./fintwin-test.db"
$env:ALLOW_SQLITE_FALLBACK="true"
$env:PYTHONPATH="."
pytest -q
```
