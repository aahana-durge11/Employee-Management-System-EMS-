# IndusNext EMS — Employee Management System

A full-stack Employee Management System for a fictional Indian company
("IndusNext Technologies"), built to resemble internal tooling used at
companies like Microsoft, Amazon, Atlassian, SAP, Salesforce, or Workday.

## Tech Stack

**Backend:** FastAPI, PostgreSQL, SQLAlchemy 2.0, Alembic, Pydantic v2, JWT auth
with role-based access control, optional Redis caching, and an in-process
producer/consumer event bus (stand-in for Kafka/RabbitMQ) that powers an
audit trail / recent-activity feed.

**Frontend:** React (Vite), Tailwind CSS, Ant Design, Redux Toolkit, TanStack
React Query, Axios, React Router, Recharts.

## Project Structure

```
ems/
├── docker-compose.yml       # Postgres + Redis for local dev
├── backend/
│   ├── app/
│   │   ├── core/            # config, security (JWT/bcrypt), RBAC deps
│   │   ├── database/        # SQLAlchemy engine/session/base
│   │   ├── models/          # ORM models (Employee, Department, Payroll, User, AuditLog)
│   │   ├── schemas/         # Pydantic request/response schemas
│   │   ├── routers/         # FastAPI route handlers
│   │   ├── services/        # Business logic (pagination, search, filter, sort)
│   │   ├── utils/           # pagination, Redis cache, event bus
│   │   └── seed/            # dummy data generator
│   └── alembic/             # DB migrations
└── frontend/
    └── src/
        ├── components/       # layout/, common/, dashboard/, employees/, departments/, payroll/
        ├── pages/            # Login, Dashboard, Employees, Departments, Payroll, Reports, Profile
        ├── redux/            # store + slices (auth, employee, department, payroll, ui)
        ├── hooks/            # React Query hooks (useEmployees, useDepartments, usePayroll, ...)
        ├── services/         # Axios API clients
        └── routes/           # ProtectedRoute, AppRoutes
```

## Prerequisites

- Python 3.11+
- Node.js 18+
- Docker Desktop (for Postgres + Redis) — or your own local Postgres instance

## 1. Start the database

```bash
docker compose up -d
```

This starts Postgres on `localhost:5433` (mapped to avoid clashing with a
native Postgres install on the default 5432) and Redis on `localhost:6379`.
If you'd rather use an existing Postgres install, create a database/user and
update `DATABASE_URL` in `backend/.env` accordingly.

## 2. Backend setup

```bash
cd backend
python -m venv .venv
source .venv/Scripts/activate      # Windows Git Bash: .venv/Scripts/activate
# .venv\Scripts\Activate.ps1       # PowerShell

pip install -r requirements.txt
cp .env.example .env               # adjust values if needed

alembic upgrade head                # create all tables
python -m app.seed.seed_data        # seed 5 departments, 50 employees, 50 payroll records

uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs (Swagger) or http://localhost:8000/redoc

## 3. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173 (Vite dev server proxies `/api` to `localhost:8000`)

## Demo Login Credentials

All accounts use dummy authentication (JWT issued against seeded users).

| Role     | Username       | Password       |
|----------|----------------|----------------|
| Admin    | `admin`        | `Admin@123`    |
| HR       | `hr_manager`   | `Hr@12345`     |
| Manager  | `dept_manager` | `Manager@123`  |
| Employee | `employee1`    | `Employee@123` |

Role-based access: only Admin/HR can create or edit employees, departments,
and payroll; only Admin can delete them. All authenticated roles can view.

## Key Features

- **Employee/Department/Payroll CRUD** with pagination, search (by name/email),
  filtering (department, status), and sorting.
- **JWT authentication + RBAC** enforced both by API dependencies and hidden
  UI actions.
- **Dashboard** with summary cards, an "Employees per Department" bar chart,
  an "Employee Status" pie chart, and a live recent-activity feed.
- **Event bus** (`backend/app/utils/messaging.py`): mutations publish domain
  events onto an in-memory queue consumed by a background thread that writes
  to the `audit_logs` table — the same producer/consumer shape as a real
  Kafka topic or RabbitMQ queue, swappable without touching calling code.
- **Optional Redis caching** for the dashboard summary; the app degrades
  gracefully to cache-misses if Redis isn't reachable.
- **Dark mode**, **CSV export** on the employee table, **toast notifications**,
  and **confirmation dialogs** before destructive actions.

## Notes

- `docker-compose.yml` maps Postgres to host port **5433** (not 5432) to avoid
  conflicting with a native Postgres service. Update `DATABASE_URL` if you
  change this.
- Re-running the seed script is idempotent — it skips seeding if employees
  already exist. To reseed from scratch, truncate the tables first.
