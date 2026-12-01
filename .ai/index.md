# AI Workspace Guide (Monorepo)

Read first when starting any non-trivial task in this repository. Route to only the doc(s) relevant to your task — do not load unrelated files.

## Workspace Map

| Workspace            | Package Name / App | Purpose                                                                 |
| -------------------- | ------------------ | ----------------------------------------------------------------------- |
| `apps/main`          | `main`             | Primary Next.js 16 web app (routes, pages, actions, APIs, app wiring)   |
| `packages/ui`        | `@repo/ui`         | Global UI primitives (shadcn + Base UI), composed UI, styles, hooks     |
| `packages/config`    | `@repo/config`     | Shared env/site config, assets, global settings                         |
| `packages/database`  | `@repo/database`   | _(planned/on demand)_ Drizzle schema, SQL, views, migrations, DB server |
| `packages/<service>` | `@repo/<service>`  | _(planned/on demand)_ Domain packages (`auth`, etc.) with `server/`     |
| `toolings/*`         | `@repo/*-config`   | Shared ESLint, TypeScript, and Tailwind tooling configs                 |

## Top-Level Docs

- [structure.md](.ai/structure.md) — Monorepo layout, package vs app responsibilities, strict server/client boundary, dependency direction, config/env rules.
- [packages.md](.ai/packages.md) — How to create and structure `packages/*` (`server/`, `schemas/`, `components/`, `package.json` subpath exports, Turborepo integration).
- [general.md](.ai/general.md) — Coding standards, minimalist UI copy rules, TypeScript/Prettier/ESLint rules, commands, verification checklist.

## Domain Guides

- **Database (`.ai/db/`)** — Everything in `packages/database/`:
  - [db/structure.md](.ai/db/structure.md) — Table, enum, view, relation, error, SQL, and seed file placement & import rules.
  - [db/migrations.md](.ai/db/migrations.md) — Drizzle Kit migrations, repeatable `.sql` apply lifecycle, commands, and change recipes.
  - [db/code-style.md](.ai/db/code-style.md) — Drizzle table, `drizzle-zod`, SQL function/trigger, and migration naming/style rules.
- **Backend (`.ai/backend/`)** — Core logic in `packages/<service>/src/server/` + Next.js adapters in `apps/<app>/`:
  - [backend/index.md](.ai/backend/index.md) — Task routing, shared core utilities vs app adapters.
  - [backend/rules.md](.ai/backend/rules.md) — Layering, immutable `AppError` pipeline, security, data formats, observability, DoD.
  - [backend/services.md](.ai/backend/services.md) — Package `server/` services, resource authz, transactions, cursor pagination, DTOs, idempotency.
  - [backend/actions.md](.ai/backend/actions.md) — App `"use server"` adapters (`next-safe-action`), thin action rules, tag revalidation.
  - [backend/api-routes.md](.ai/backend/api-routes.md) — App REST `route.ts` adapters, `ApiResult<T>`, versioning, security headers.
  - [backend/webhooks-cron.md](.ai/backend/webhooks-cron.md) — Webhook HMAC + `after()` claiming, `CRON_SECRET` handlers.
- **Frontend (`.ai/frontend/`)** — Global UI in `packages/ui/`, domain UI in `packages/<service>/`, app pages/wiring in `apps/<app>/`:
  - [frontend/index.md](.ai/frontend/index.md) — 3-tier UI architecture, shadcn + Base UI strict rules, topic routing.
  - [frontend/theming.md](.ai/frontend/theming.md) — Tailwind v4 CSS-first `@theme inline` & OKLCH tokens in `packages/ui/src/styles/globals.css`.
  - [frontend/dark-mode.md](.ai/frontend/dark-mode.md) — Global dark mode, `settings.dark_mode`, `@custom-variant dark`.
  - [frontend/surfaces.md](.ai/frontend/surfaces.md) — Single default surface vs opt-in `multi_surface` config and shells.
  - [frontend/state.md](.ai/frontend/state.md) — Zustand stores, `nuqs` URL state, TanStack Query, provider composition order.
  - [frontend/tables.md](.ai/frontend/tables.md) — Domain-free `DataTable` in `packages/ui`, feature columns, cursor pagination, virtualization.
  - [frontend/forms.md](.ai/frontend/forms.md) — `useActionForm`, `FormField`/`FormSubmit`/`FormError`, draft persistence.
  - [frontend/wizard-forms.md](.ai/frontend/wizard-forms.md) — `useWizardForm`, multi-step validation, DB/localStorage drafts.
  - [frontend/charts.md](.ai/frontend/charts.md) — Lazy-loaded shadcn/Recharts wrappers, `useChartConfig()`, formatted tooltips.
  - [frontend/animation.md](.ai/frontend/animation.md) — Variant-driven `<Motion>` wrapper, duration caps, reduced motion.
  - [frontend/loading.md](.ai/frontend/loading.md) — 4-layer loading, skeletons, `dynamic()`, image blur strategy.
  - [frontend/format.md](.ai/frontend/format.md) — `Intl`-only `getFormat()` & `useFormat()`, integer minor units, locale priority.
  - [frontend/icons.md](.ai/frontend/icons.md) — `@tabler/icons-react` individual imports & dynamic `<Icon>` resolver.

## Quick Task Router

| Task                                                | Read First                                                                |
| --------------------------------------------------- | ------------------------------------------------------------------------- |
| Create a new workspace package (`auth`, etc.)       | `.ai/structure.md` -> `.ai/packages.md`                                   |
| Add/modify DB tables, views, SQL, or migrations     | `.ai/db/structure.md` -> `.ai/db/code-style.md` -> `.ai/db/migrations.md` |
| Implement core domain/service logic (e.g. OTP/auth) | `.ai/structure.md` -> `.ai/backend/rules.md` -> `.ai/backend/services.md` |
| Add Next.js Server Actions or API routes in an app  | `.ai/backend/rules.md` -> `.ai/backend/actions.md` or `api-routes.md`     |
| Add global UI primitives or composed components     | `.ai/frontend/index.md` -> relevant topic under `.ai/frontend/`           |
| Build a package component + wire it into `apps/`    | `.ai/structure.md` -> `.ai/packages.md` -> `.ai/frontend/index.md`        |
