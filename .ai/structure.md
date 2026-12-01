# Monorepo Structure & Boundaries

Read when: deciding where files, features, UI components, services, schemas, or server-only code live in this monorepo.
Skip when: writing details inside an already-chosen file (use `.ai/db/`, `.ai/backend/`, or `.ai/frontend/`).

## Workspace Layout

```
.
├── apps/
│   └── main/                     # Primary Next.js 16 app (more apps e.g. admin/ can be added here)
│       ├── next.config.ts        # Loads root .env* files, configures Turbopack & security headers
│       ├── components.json       # Maps ui -> @repo/ui/components/ui, utils -> @repo/ui/lib/utils
│       └── src/
│           ├── app/              # App Router pages, layouts, loading/error, API routes, webhooks, cron
│           ├── features/         # App-specific feature wiring (actions/, thin wrappers, page-only UI)
│           ├── lib/              # App-specific adapters (safe-action.server.ts, http/route.server.ts)
│           └── providers/        # App-level provider composition wrapping @repo/ui providers
│
├── packages/
│   ├── ui/                       # @repo/ui — Global shared UI primitives, composed UI, styles, hooks
│   │   ├── components.json       # shadcn (base-vega, tabler, rsc) source of truth
│   │   └── src/
│   │       ├── styles/globals.css
│   │       ├── components/       # ui/, composed/, data-table/, form/, feedback/, layout/
│   │       ├── hooks/            # Shared UI hooks (use-action-form, use-data-table, etc.)
│   │       ├── lib/              # utils.ts, format/
│   │       ├── providers/        # Shared providers (Query, Motion, Theme, Surface)
│   │       └── stores/           # Shared UI Zustand stores (ui.store, filter.store, surface.store)
│   │
│   ├── config/                   # @repo/config — Shared site config, non-secret env, settings, assets
│   │   └── src/
│   │       ├── server/           # (on demand) Server-only validated secrets (import "server-only")
│   │       ├── utils/            # site.ts, env.ts, settings.ts
│   │       └── assets/
│   │
│   ├── database/                 # @repo/database — (on demand) Single source of truth for DB
│   │   ├── drizzle.config.ts
│   │   ├── drizzle/              # Migration history
│   │   ├── scripts/              # apply-sql.ts, check-db.ts, seed.ts, connection.ts
│   │   └── src/
│   │       ├── schema/           # Tables, zod, relations, errors, table/group SQL, _fn, views
│   │       ├── enums/            # pgEnum + values
│   │       ├── views/            # Cross-group views
│   │       ├── _shared/          # Reusable column builders
│   │       ├── global/           # global.pre.sql, global.sql, shared fn/
│   │       ├── seeds/            # Idempotent reference & fixture seeds
│   │       └── server/           # DB client & error mapper (strictly server-only)
│   │
│   └── <service>/                # @repo/<service> — (on demand, e.g. auth, notifications, billing)
│       └── src/
│           ├── server/           # Strictly server-only core APIs, business logic, queries, mappers
│           ├── schemas/          # Client + server shared Zod contracts & inferred types
│           ├── types/            # Shared DTOs & constants
│           ├── components/       # Domain-specific or modified UI components built on @repo/ui
│           └── hooks/            # (optional) Domain client hooks/stores
│
└── toolings/                     # @repo/eslint-config, @repo/typescript-config, @repo/tailwind-config
```

## Logic Placement (Strict)

```
apps/<app> (Next.js Runtime Layer)
  ├── Server Components ──┐
  ├── Server Actions    ──┼──► packages/<service>/server (core logic, authz, AppError, DTOs)
  ├── REST route.ts     ──┤         │
  └── Webhooks / Cron   ──┘         ▼
                             packages/database/server (db client, transactions, mapDbError)
```

| Concern                                                           | Lives In                               | Never Lives In                        |
| ----------------------------------------------------------------- | -------------------------------------- | ------------------------------------- |
| Tables, enums, views, SQL, migrations, DB client                  | `packages/database` (`@repo/database`) | `apps/*` or other `packages/*`        |
| Global UI primitives, data-table, form wrappers, theme CSS        | `packages/ui` (`@repo/ui`)             | `apps/*` (except app-only glue)       |
| Shared site metadata, settings flags, public env                  | `packages/config` (`@repo/config`)     | Hardcoded in apps                     |
| Core domain logic (e.g. `createUser`, `sendOtp`, `verifyOtp`)     | `packages/<service>/src/server/`       | `apps/*` actions or `route.ts`        |
| Domain-local or modified UI components (e.g. `<LoginForm>`)       | `packages/<service>/src/components/`   | `packages/ui` (keep `ui` domain-free) |
| `"use server"` Next.js Server Actions, `route.ts`, webhooks, cron | `apps/<app>/src/`                      | `packages/*`                          |
| Page routes, app layouts, wiring actions to components            | `apps/<app>/src/`                      | `packages/*`                          |

## Server / Client Boundary (Critical Security Rule)

1. **Dedicated `server/` directory in packages**: Every package with server-side logic (`packages/database`, `packages/config` for secrets, `packages/<service>`) MUST isolate all server-only code inside `src/server/`.
2. **Runtime guard**: Every entrypoint and module in `src/server/` (and every `.server.ts` file in `apps/<app>/src/lib/`) MUST declare `import "server-only";` at line 1 so any accidental client import fails at build time.
3. **Package export isolation**: `package.json` MUST expose server code ONLY through explicit `"./server"` (or `"./server/*"`) subpaths. NEVER re-export `src/server/*` from the package root `.`, `components/`, `schemas/`, or `types/`.
4. **No Next.js request coupling in packages**: Package `src/server/` APIs NEVER import `next/server`, `next/headers`, `cookies()`, or `"use server"`. They accept explicit arguments (`user`, `input`, etc.) and return serializable DTOs or throw `AppError`.
5. **App adapters stay thin**: `apps/<app>/` owns `"use server"` actions and `route.ts` handlers. They read the session/request, validate input with `@repo/<service>/schemas`, call `@repo/<service>/server`, revalidate Next.js cache tags, and return the DTO.
6. **Client-safe components in packages**: Components in `packages/<service>/src/components/` NEVER import from `../server` or from an app's `"use server"` files. They accept `onSubmit` / `action` / data props and are wired inside `apps/<app>/`.

## Dependency Direction

- `apps/*` -> `@repo/ui`, `@repo/config`, `@repo/<service>`, `@repo/database/server` (prefer going through `@repo/<service>/server` rather than querying DB directly from app routes/actions).
- `packages/<service>/src/server` -> `@repo/database/server`, `@repo/config`, `@repo/core` (shared errors/logger/pagination). NEVER imports `apps/*` or `packages/ui`.
- `packages/<service>/src/components` -> `@repo/ui`, `@repo/<service>/schemas`, `@repo/<service>/types`. NEVER imports `../server` or `@repo/database/server`.
- `packages/ui` -> React, Base UI, Tabler, Tailwind, `@repo/config` (optional). NEVER imports `@repo/database` or domain packages.
- `packages/database` -> Drizzle, Zod, `pg`, `server-only`. NEVER imports `apps/*`, `packages/ui`, or domain packages.
- Circular dependencies between packages are forbidden. Cross-domain DB foreign keys and service calls must follow a clear DAG.

## Environment Variables & Config

- Root `.env*` files are loaded by `apps/<app>/next.config.ts` and referenced in `turbo.json` (`globalDependencies`, `globalEnv`, or task `env`) so Turborepo caches remain accurate and `eslint-plugin-turbo` (`turbo/no-undeclared-env-vars`) passes.
- Public client-safe variables use `NEXT_PUBLIC_*` (or explicit non-secret fields in `@repo/config`).
- Server secrets (`DB_URL`, `CRON_SECRET`, API keys, webhook secrets) MUST be read only inside server-only modules (`@repo/config/server` or app `env.server.ts`) and NEVER exposed to client bundles.
