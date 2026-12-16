# Frontend stack

Decided for the Ticketing System frontend shell, on branch
`renzdetorres/ticketing-system-frontend-work`.

## What was chosen

| Concern | Choice | Version |
| --- | --- | --- |
| UI library | React | 19 |
| Language | TypeScript | 6 |
| Build tool / dev server | Vite | 8 |
| Routing | React Router (`react-router-dom`) | 7 |
| Styling | Tailwind CSS (via `@tailwindcss/vite`) | 4 |
| Unit tests | Vitest + Testing Library + jsdom | 5 / 16 |
| Linting | ESLint (flat config) + `typescript-eslint` | 10 / 8 |

The owner's mandated project stack is React.js or Next.js, JWT auth, and a REST
API. This is the React.js option: Vite is the build tool, not a competing
framework. Next.js was considered and explicitly ruled out by the owner for this
project.

## Why each piece

**React + TypeScript.** Mandated. TypeScript is what lets the schema in
[pull request #1](https://github.com/renzdetorres/ticketing_system/pull/1) be
mirrored as types, so a field that does not exist in the database fails to
compile rather than failing in production.

**Vite rather than Next.js.** The application is a signed-in operational tool.
Every screen sits behind authentication, so there is nothing to server-render
for SEO and no public page to pre-render. Next.js would add a server runtime
and a rendering model to reason about for no benefit here, and the backend is a
separate ASP.NET Core Web API — adding a Node server in front of it would mean
two backends to deploy. A Vite build is a static bundle that any host or CDN can
serve.

**React Router.** The standard client-side router for a React SPA. Role gating
lives on the route definition (`ProtectedRoute`), so a page cannot be reached by
a role its route does not list.

**Tailwind CSS.** Utility classes keep the responsive and focus-state rules next
to the markup they apply to, which matters for the accessibility floor this
slice has to hold. Tailwind 4 is configured through the Vite plugin, with theme
tokens in `src/index.css` — there is no `tailwind.config.js` in v4.

**Vitest + Testing Library.** Vitest shares Vite's transform pipeline, so there
is one build configuration rather than two. Testing Library queries by role and
label, which means the tests fail when a control loses its accessible name —
the accessibility rules are enforced by the suite rather than documented and
forgotten.

## Rules this codebase holds to

**One server boundary.** Every server call goes through `src/api/client.ts`.
There is no `fetch`, no `axios`, and no base URL anywhere else in the app; an
ESLint rule (`no-restricted-globals` on `fetch`) fails the build if one appears.

**No invented contract.** The backend API does not exist yet. Every function in
the API client is a stub marked `TODO: wire to backend API` that returns local
fixtures from `src/api/fixtures.ts`. Types mirror the schema PR's field names,
and where the schema has no column for something the UI would want, the gap is
marked with a TODO rather than filled in with a guess.

**UI gates are not security.** `ProtectedRoute`, the sidebar filter and
`src/utils/permissions.ts` decide what the interface offers. Every one of those
rules has to be enforced again on the server.

## Commands

```
npm install      # install dependencies
npm run dev      # dev server
npm run typecheck
npm run lint
npm run test     # Vitest, single run
npm run build    # typecheck + production bundle to dist/
```

## Known gaps

- `tickets` has no title, subject or description column in the schema PR, so
  tickets are identified by `ticketNumber` alone. A complaint's text has nowhere
  to live yet.
- `users` has no display-name column, so people are shown by email address.
- `TicketStatus` maps `In_Progress` and `On_Hold` to strings containing a space.
  Which spelling crosses the wire depends on the API contract; the UI keeps the
  Prisma client spelling internally and renders the mapped labels.
- "Overdue" has no definition: there is no due date or service-level column.
- Sessions do not survive a reload. JWTs are held in memory only (see
  `src/api/tokens.ts`); restoring a session needs a real endpoint or an httpOnly
  refresh cookie.
