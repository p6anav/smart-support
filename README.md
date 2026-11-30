# SupportDesk AI

A focused issue-tracking workspace built for the Angular technical assessment. Includes five lazy-loaded routes, ticket CRUD, team assignment, comments, a transactional activity timeline, live dashboard charts, and explicitly labeled deterministic mock AI. No API key or paid service is needed.

## Quick start (PowerShell)

Prerequisites: Node.js **22.12+ or 24**, npm 11, Docker Desktop running with Linux containers. PostgreSQL 17 can also be installed directly.

Run from the repository root:

```powershell
npm install
Copy-Item backend/.env.example backend/.env
docker compose up -d --wait
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Open **http://localhost:4200**. API: **http://localhost:3100/api/health**. Keep `backend/.env` private. The seed adds five people and eighteen realistic tickets, with overdue work and six months of actual resolution events. Re-running it preserves existing tickets. The Compose password is a local development default; change both `POSTGRES_PASSWORD` and `DATABASE_URL` for other environments.

If Docker reports that its pipe cannot be found, open Docker Desktop and wait for the engine to start. If port 5432 is occupied, change the Compose host port and the port in `DATABASE_URL`. Use `docker compose down` to stop PostgreSQL; the named volume retains data.

## Commands

```powershell
# Separate terminals instead of npm run dev
npm run dev -w backend
npm start -w frontend

# Production
npm run build
npm start -w backend
# In another terminal:
$env:API_URL = 'http://127.0.0.1:3100/api'
$env:PORT = '4000'
npm run serve:ssr -w frontend

# Tests
npm test
# Database integration test, after migration and seed:
$env:RUN_DB_TESTS = '1'
npm test -w backend
Remove-Item Env:RUN_DB_TESTS
```

Production SSR is served on **http://localhost:4000**. The SSR server forwards browser `/api` calls to `API_URL`; server rendering uses the same backend directly. `HTTP_TRANSFER_CACHE_ORIGIN_MAP` maps that backend to the incoming request origin so hydration can reuse GET responses. `PUBLIC_ORIGIN` is the fallback when a request context is absent. Environment values for the SSR process must be set in the shell/process manager; `frontend/.env.example` documents them. Angular development uses `frontend/proxy.conf.json` instead. No endpoint is compiled into the browser bundle.

## Features and routes

| Route | Capability |
| --- | --- |
| `/dashboard` | Seven KPIs, status and priority distributions, creation/resolution trends, recent, high-priority and overdue tickets |
| `/tickets` | Search title/ID, category/status/priority/assignee/date filters, sort field/direction, CRUD actions |
| `/tickets/new` | Reactive form, inline validation, AI analysis, explicit apply suggestions action |
| `/tickets/:id` | Description, status/assignment changes, comments, properties, AI advice, activity history |
| `/tickets/:id/edit` | Reused form, audit-preserving updates |

The root and unknown routes redirect to the dashboard. Filtering persists in browser `sessionStorage`. Storage failures leave in-memory filtering usable. Dates are UTC; a date-only deadline is overdue on the next UTC calendar day, and Resolved/Closed work is excluded. Editing an overdue ticket may retain its original deadline; any replacement deadline must be today or later.

## Architecture

```text
frontend/src/app/
  core/models, services, state, utils
  layout/                      # shell, sidebar, header
  shared/components/           # reusable UI, dialog, charts, AI panel
  features/dashboard, tickets  # lazy feature pages
backend/src/
  routes -> controllers -> services -> repositories -> Prisma/PostgreSQL
  config, middleware, validators, utils
backend/prisma/                 # model, migration, relative seed
backend/sql/                    # equivalent SQL schema and seed
docs/                           # API and verification notes
```

Angular 21, standalone OnPush components, strict templates/TypeScript, Signals, Reactive Forms, HttpClient with Fetch, SSR/hydration and event replay. Native CSS uses the specified palette, structural borders, no shadows or gradients, responsive layouts and SVG icons. Express 5, TypeScript, Prisma 6, PostgreSQL 17, and Zod 4 on the backend.

`TicketStore` is the ticket source of truth. Writable signals are private; public signals are readonly. Filtering and dashboard metrics are computed; components do not maintain duplicate ticket lists. Successful mutations replace tickets immutably using the full API response, with no redundant refetch. Requests for initial ticket/user data are deduplicated. Filter storage runs only after browser rendering. AI uses a request version to ignore stale results and is cleared when the draft or ticket changes.

Ticket IDs come from a PostgreSQL sequence. Changes and their activity records commit together in transactions. Updates lock the row to keep concurrent audit previous/next values correct. Status/assignment changes made through the edit endpoint create their specific audit events; other edits create `UPDATED` events. Foreign keys cascade ticket deletion to activities. All database calls use Prisma parameterization.

## Database alternatives

The migration contains the same schema as `backend/sql/001_schema.sql`. Use **one** schema setup method, not both. For direct SQL setup with `psql` installed:

```powershell
psql 'postgresql://supportdesk:supportdesk_local@localhost:5432/supportdesk' -f backend/sql/001_schema.sql
psql 'postgresql://supportdesk:supportdesk_local@localhost:5432/supportdesk' -f backend/sql/002_seed.sql
npm run db:generate
```

The SQL seed and Prisma seed use the same fixtures and relative UTC date rules. To regenerate SQL after changing fixtures:

```powershell
npm run build -w backend
node backend/scripts/generate-sql-seed.mjs
```

## Verification status and limitations

See [API reference](docs/API.md), [performance/SSR verification](docs/PERFORMANCE.md), and [AI workflow report](AI_WORKFLOW_REPORT.md).

Backend build and strict Angular compiler checks (including test source/templates) were executed successfully. Backend unit/HTTP tests were executed; exact final counts are recorded in the workflow report. Full Angular bundle/test execution was attempted but this managed Windows terminal denies esbuild access to an ancestor directory. Execute the documented build/test commands in your normal terminal. Docker's engine was not running in the development session, so database integration, live browser workflows, SSR responses, and Lighthouse scores are **not yet verified**. No measured score is claimed.

This is an assessment workspace, not an authenticated multi-tenant deployment. Authentication was explicitly excluded. The current actor is `Workspace agent`, the profile is a seeded workspace identity, and AI is rule-based mock advice. Add access controls before exposing customer data publicly. List filtering/sorting loads the ticket dataset into memory to match the centralized client store; server pagination and database aggregation are the next scale improvements. No optimistic concurrency conflict UI, pagination, attachment uploads, or real language-model integration is included.

Git was initialized, but the managed agent terminal cannot write `.git/index.lock`. To save the implementation from your normal terminal:

```powershell
git add .gitignore package.json package-lock.json docker-compose.yml master-prompt.md backend
git commit -m "feat(api): add support API and persistent database"
git add frontend
git commit -m "feat(web): add Angular support workspace"
git add README.md docs AI_WORKFLOW_REPORT.md start.ps1
git commit -m "docs: add setup and verification reports"
```
