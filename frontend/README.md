# Ticketing System — frontend

React + TypeScript + Vite shell for the Ticketing System. **Not connected to a
backend:** no API exists yet, so every screen reads local mock fixtures through
stubbed client functions.

See [`docs/frontend-stack.md`](docs/frontend-stack.md) for the stack choice and
its reasoning.

## Getting started

```
npm install
npm run dev
```

Sign in with any password and one of the fixture addresses, which select the
role:

| Address | Role |
| --- | --- |
| `requester@example.test` | Requester |
| `support@example.test` | Support staff |
| `supervisor@example.test` | Supervisor |
| `admin@example.test` | Administrator |

## Layout

```
src/
  api/          the only server boundary — every function is a marked stub
  auth/         auth context; session calls go through src/api/
  components/   reusable UI components
  layout/       app shell: header, collapsible sidebar, navigation
  pages/        screens, grouped by role
  routes/       route table, protected-route wrappers, error boundary
  types/        domain types mirrored from the database schema PR
  utils/        validation, formatting, role/permission helpers
```

## The one rule

All server access goes through `src/api/client.ts`. Do not add `fetch` or an
HTTP client anywhere else — an ESLint rule fails the build if you do. Until the
backend API contract exists, do not invent an endpoint or a database field; add
a stub with a `TODO: wire to backend API` marker, or leave a TODO describing the
gap.
