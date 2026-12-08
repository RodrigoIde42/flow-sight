# FlowSight

[![CI](https://github.com/RodrigoIde42/flow-sight/actions/workflows/ci.yml/badge.svg)](https://github.com/RodrigoIde42/flow-sight/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**A personal-finance app that looks forward, not just back.** FlowSight tracks
accounts, categories and transactions like a normal budgeting tool. It also
uses your own history to forecast where your balance is heading: a projected
balance, how long your money lasts, how likely you are to go negative, and
which recurring bills are coming up before the end of the month.

![FlowSight overview](docs/screenshot.png)

<table>
  <tr>
    <td width="40%"><img src="docs/screenshots/transactions.png" alt="Transactions" /></td>
    <td width="40%"><img src="docs/screenshots/accounts.png" alt="Accounts" /></td>
    <td width="20%" rowspan="1"><img src="docs/screenshots/mobile.png" alt="Overview on mobile" /></td>
  </tr>
</table>

<sub>Screenshots use mock data.</sub>

## Features

- **Accounts, categories and transactions**: full CRUD, bulk delete, and
  sortable, filterable tables.
- **CSV import**: upload a bank export, map its columns to fields, and
  bulk-insert the rows. Dates and amounts in common bank formats
  (`dd/MM/yyyy`, `R$ 1.234,56`, `(45.00)`, …) are understood.
- **Overview dashboard** (`GET /api/overview`): current balance, a month-end
  forecast with an on-track / at-risk status, this month's spending, a balance
  trend with the forecast drawn to the end of the month (1M / 3M / 6M / 1Y),
  recent transactions, spending by category and upcoming bills.
- **Account balances**: enter what your bank shows today and the opening
  balance is derived from your transactions.
- **Forecasting API** (`GET /api/forecasts`):
  - **Deterministic projection**: average monthly income and expenses, each
    with a least-squares trend, projected 6 months ahead, plus runway and a
    risk score.
  - **Monte Carlo simulation**: 1,000 balance paths with normally
    distributed income *and* expenses based on your historical volatility.
    Returns the mean, the P10/P50/P90 band, and the probability of a
    negative balance.
  - **Recurring expense detection**: finds regular charges in your history
    and merges them with recurring transactions you entered by hand, then
    subtracts the ones due before month-end.

## Tech stack

| Layer      | Choice                                                         |
| ---------- | -------------------------------------------------------------- |
| Framework  | Next.js 16 (App Router), React 19, TypeScript (strict)         |
| API        | Hono mounted in a Next route handler, Zod validation           |
| Data       | Drizzle ORM on Neon serverless Postgres                        |
| Auth       | Clerk (middleware for pages, `@hono/clerk-auth` for the API)   |
| Client     | TanStack Query with the typed Hono client (`hc<AppType>`), Zustand |
| UI         | Tailwind CSS 4, shadcn/ui on Radix primitives, Recharts        |
| Tooling    | Bun, Vitest, Biome, ESLint, GitHub Actions                     |

## Getting started

Prerequisites: [Bun](https://bun.sh) ≥ 1.3, a Postgres database (a free
[Neon](https://neon.tech) project works), and a [Clerk](https://clerk.com)
application.

```bash
git clone https://github.com/RodrigoIde42/flow-sight.git
cd flow-sight
bun install

cp .env.example .env.local   # Next.js reads this file
cp .env.example .env         # drizzle-kit reads this one; fill in both

bun run db:migrate           # apply the SQL migrations in ./drizzle
bun run dev                  # http://localhost:3000
```

| Script               | What it does                                 |
| -------------------- | -------------------------------------------- |
| `bun run dev`        | Start the Next.js dev server                 |
| `bun run test`       | Run the Vitest suite once                    |
| `bun run test:watch` | Run Vitest in watch mode                     |
| `bun run typecheck`  | `tsc --noEmit` over the whole project        |
| `bun run db:generate`| Generate a migration from `db/schema.ts`     |
| `bun run db:studio`  | Open Drizzle Studio                          |

## Architecture

```
Browser ──► Next.js App Router pages (app/(dashboard), app/(auth))
              │  React components + TanStack Query hooks (features/*/api)
              │  typed via hc<AppType>, so client and API share types
              ▼
          app/api/[[...route]]/route.ts   ← one Hono app mounted at /api
              ├── /accounts  /categories  /transactions   (CRUD + bulk ops)
              ├── /summary                              (dashboard aggregates)
              ├── /goals  /recurring-transactions
              └── /forecasts ─────────────┐
              │  Clerk auth + Zod validators on every route
              ▼                            ▼
          Drizzle ORM (db/schema.ts)   lib/forecast/  (pure functions, unit-tested)
              ▼                          featureExtraction → deterministic
          Neon Postgres                                    → monteCarlo
                                         recurringExpense + recurringMapper
                                           → upcomingExpenses
```

```
app/            Next.js routes: dashboard pages, auth pages, Hono API
features/       Per-domain UI: forms, sheets, Zustand stores, Query hooks
components/     Shared UI (charts, tables, filters) and shadcn/ui primitives
lib/forecast/   Forecasting engine: no I/O, so it is easy to test
lib/math/       Small stats helpers (sum, mean, std)
db/             Drizzle schema, client and shared queries
drizzle/        Generated SQL migrations
```

**Design decisions**

- **Money is stored as integer miliunits** (1.00 = 1000). It is converted to
  decimals only at the edges, so the database never accumulates
  floating-point drift.
- **The forecast engine is plain functions.** The `/forecasts` route does the
  database I/O and passes plain arrays to `lib/forecast`, so all the math can
  be unit-tested without a database. The Monte Carlo function accepts an
  injectable random source, which makes its tests deterministic.
- **One Hono app for the whole API.** Exporting its `AppType` gives the
  frontend end-to-end type safety without code generation.

### How the forecast works

1. **Feature extraction**: transactions are grouped into calendar months,
   oldest first, with zero-filled gaps so each index is exactly one month
   apart. For both income and expenses we compute the mean, the population
   standard deviation, and the ordinary-least-squares slope over month
   indices.
2. **Deterministic projection**: income and expenses are each extended
   along their trend for *N* months, giving a projected balance. Runway is
   `balance / (expenses − income)` when you are burning cash.
3. **Monte Carlo**: each simulated month draws income and expenses from
   `N(mean, std²)`, generated with Box–Muller and truncated at 0. Running
   1,000 paths gives a distribution of end balances instead of a single
   number.

## Testing & CI

Vitest covers the parts of the app where a wrong number is easy to miss:

- **Forecast math** (`lib/forecast`, `lib/math`): feature extraction, trend
  slopes, the deterministic projection and the Monte Carlo simulation. These
  include regression tests for bugs that were found and fixed, for example a
  `reduce()` without an initial value that dropped a term from the slope
  denominator, and newest-first month ordering that flipped the sign of every
  trend.
- **Overview calculations** (`lib/overview`): averages over complete months
  only, the month-end forecast, balance at a given day, the daily balance
  trend with its forecast segment, the top-categories grouping, and category
  percentages that always add up to 100.
- **CSV import parsing** (`features/transactions/lib`): dates in ISO,
  `dd/MM/yyyy`, `MM/dd/yyyy` and other bank formats, and amounts with currency
  symbols, either thousands/decimal convention and `(45.00)` / `45.00-`
  negatives, plus the inputs that must be rejected.

GitHub Actions runs the typecheck and the test suite on every push to `main`
and on every pull request.

## Roadmap

- [ ] **Forecast range**: shade the Monte Carlo P10–P90 band around the
      balance trend's forecast line (the forecast line is built; the
      simulation's API is already done).
- [ ] **Goals ("Dream Achievement")**: UI on top of the existing `goals`
      table, showing time-to-completion based on projected net cash flow.
- [ ] **Recurring transactions UI**: manage the recurring transactions the
      API already supports, and confirm or dismiss detected ones.
- [ ] **Better recurring detection**: group by payee as well as category, and
      handle monthly charges whose day of the month varies.
- [ ] **Model upgrades**: account for seasonality (yearly bills), weight
      recent months more heavily, and correlate income with expenses in the
      simulation.
- [ ] **Forecast horizon parameter**: let the user choose it, instead of the
      hard-coded 6 months.
- [ ] **Lint clean-up**: replace the remaining `any` types in the CSV upload
      button, then add `lint` to CI.
- [ ] **API tests**: integration tests for the Hono routes against a Neon
      branch.
- [ ] **Deploy**: a public demo on Vercel with seeded sample data.

## AI-assisted development

FlowSight is built with AI coding assistants in the terminal. I treat their
output like a pull request from a colleague: I read it, test it and
challenge it, and I don't accept it blindly. The forecast fixes above are an
example. Each one has a test showing that the old behavior was wrong.

## License

[MIT](LICENSE) © 2026 Rodrigo Ide
