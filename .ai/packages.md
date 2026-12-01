# Workspace Packages Guide (`packages/*`)

Read when: creating a new package under `packages/` (e.g., `auth`, `database`, `notifications`, `core`) or modifying package exports, TypeScript, or ESLint setup.
Skip when: working inside an existing app page or editing DB table files (use `.ai/db/`).

## Standard Package Anatomy

Every domain/service package (`packages/<name>`) follows this structure:

```
packages/<name>/
├── package.json
├── tsconfig.json
├── eslint.config.mjs
└── src/
    ├── server/                   # STRICTLY SERVER-ONLY (import "server-only")
    │   ├── index.ts              # Public server API barrel (imported via @repo/<name>/server)
    │   ├── <verb>-<noun>.ts      # Core service use-cases (e.g. create-user.ts, send-otp.ts)
    │   ├── queries/              # (at 5+ query files)
    │   ├── mappers/              # Row -> DTO mappers
    │   ├── integrations/         # External provider SDKs (SMS, email, payment)
    │   └── internal/             # Private server helpers (NOT re-exported in server/index.ts)
    ├── schemas/                  # Client + server Zod schemas (e.g. auth.schema.ts)
    │   └── index.ts
    ├── types/                    # Serializable DTO types, error codes, constants
    │   └── index.ts
    ├── components/               # Domain UI built on @repo/ui (e.g. login-form.tsx)
    └── hooks/                    # (optional) Domain client hooks/stores
```

> Start simple: create only the folders actually needed (`schemas/`, `server/`, `components/`). Split `queries/`, `mappers/`, or `internal/` only when file count warrants it (5+ files).

## `package.json` Exports Contract

Expose explicit subpaths so apps and other packages can NEVER accidentally pull server code into a client bundle:

```json
{
  "name": "@repo/<name>",
  "version": "0.0.0",
  "type": "module",
  "private": true,
  "exports": {
    "./server": "./src/server/index.ts",
    "./schemas": "./src/schemas/index.ts",
    "./types": "./src/types/index.ts",
    "./components/*": "./src/components/*.tsx",
    "./hooks/*": "./src/hooks/*.ts"
  },
  "scripts": {
    "lint": "eslint . --max-warnings 0",
    "check-types": "tsc --noEmit"
  },
  "dependencies": {
    "server-only": "^0.0.1"
  },
  "devDependencies": {
    "@repo/eslint-config": "workspace:*",
    "@repo/typescript-config": "workspace:*"
  }
}
```

### Rules for Exports & Boundaries

1. **No root `.` barrel mixing client & server**: Never re-export `./src/server/*` from `.`, `./schemas`, `./types`, `./components/*`, or `./hooks/*`.
2. **Always `import "server-only"`**: Every file in `src/server/` (at minimum `src/server/index.ts` and every exported server module) MUST import `"server-only"` at the top.
3. **Never put `"use server"` inside `packages/*`**: Server Actions and Route Handlers belong in `apps/<app>/`. Packages export pure TypeScript server functions (`createUser`, `verifyOtp`, `sendOtp`) that apps wrap inside `authedAction` / `actionClient` / `route()`.
4. **Never import `next/headers` or `next/server` in packages**: Accept `user`, `ip`, `userAgent`, `locale`, etc. as explicit function parameters.
5. **Domain UI stays callback-driven**: Components in `packages/<name>/src/components/` use `@repo/ui` primitives and `@repo/<name>/schemas`, and accept callbacks/actions via props (e.g., `onSubmit`, `onVerifyOtp`) so any app (`apps/main`, `apps/admin`) can supply its own Server Action.

## TypeScript & ESLint Setup

- **Non-UI package (`database`, server-heavy packages)**:
  - `tsconfig.json` extends `@repo/typescript-config/base.json` (with `"module": "ESNext"`, `"moduleResolution": "Bundler"`, `"noEmit": true` — matching `packages/config/tsconfig.json`).
  - `eslint.config.mjs` extends `@repo/eslint-config/base`.
- **UI-containing package (`packages/ui`, domain packages with `src/components/`)**:
  - `tsconfig.json` extends `@repo/typescript-config/react-library.json` (with `"module": "ESNext"`, `"moduleResolution": "Bundler"`, `"noEmit": true` — matching `packages/ui/tsconfig.json`).
  - `eslint.config.mjs` extends `@repo/eslint-config/react-internal`.

## Consuming Packages in `apps/*`

1. Add `"@repo/<name>": "workspace:*"` to `apps/<app>/package.json` dependencies and run `pnpm install`.
2. Add Tailwind CSS v4 `@source` coverage if the package ships Tailwind classes in `src/components/` (either in `packages/ui/src/styles/globals.css` or the consuming app CSS) so utility classes are never purged.
3. Import server APIs exclusively via `@repo/<name>/server` inside Server Components, Server Actions (`"use server"`), Route Handlers, Webhooks, or Cron jobs.
4. Import components, schemas, and types in client or shared code via `@repo/<name>/components/*`, `@repo/<name>/schemas`, and `@repo/<name>/types`.

## Shared Core Runtime Utilities (`@repo/core`)

When the first service package or backend feature is introduced, create `packages/core` (`@repo/core`) for cross-package backend contracts that both `packages/*` and `apps/*` depend on:

- `@repo/core/errors` — `AppError`, `Err`, `ERROR_STATUS`
- `@repo/core/http` — `ApiResult`, `ActionError`, `Page`, `pageQuery`, `encodeCursor`, `decodeCursor`, `MAX_LIST_LIMIT`
- `@repo/core/logger` — structured JSON `logger` (`configureLogger`)
- `@repo/core/server` — (`import "server-only"`) shared server-only helpers such as `withIdempotency`

Next.js-specific server wrappers (`safe-action.server.ts`, `route.server.ts`, `webhook.server.ts`) live in each app's `src/lib/` (since they bind Next.js `cookies()`, `NextRequest`, `NextResponse`, and app auth).

## Enforcing Boundaries with Lint

Add `no-restricted-imports` in `toolings/eslint-config/` (or package/app `eslint.config.mjs`) to prevent accidental boundary leaks:

- Inside `packages/database/src/`: ban `@repo/database*` (must use relative paths for Drizzle Kit).
- Outside `packages/database/`: ban relative paths into `packages/database/*` (must use `@repo/database/*`).
- Client files (`"use client"` / `components/` / `hooks/` / `stores/`): ban `*/server`, `@repo/database/server`, `@repo/config/server`, and `*.server`.

