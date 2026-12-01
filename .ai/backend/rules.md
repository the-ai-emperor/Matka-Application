# Backend Rules

Read when: writing, editing, or reviewing any server-side code (package `server/` APIs, app actions, routes, repositories, server utilities).
Skip when: only placing or locating files (use `.ai/structure.md`), only writing database schema (use `.ai/db/`).

## Architecture

- MUST follow this dependency direction:
  `apps/<app>` adapters (Server Components, Server Actions, REST `route.ts`, webhooks, cron) -> `packages/<service>/src/server/` (services -> repositories -> `@repo/database/server`) -> DB. NEVER the reverse.
- Package `src/server/` services NEVER import `next/server`, `next/headers`, `cookies()`, `"use server"`, or any Next.js request API. They receive `user` (and explicit request metadata like `ip` / `locale`) as arguments.
- Repositories/queries hold all DB queries (inside `packages/<service>/src/server/`). Select only needed columns, always parameterize, and map DB unique-violation errors via `mapDbError` from `@repo/database/server`.
- Schemas are shared contracts. One Zod schema per input, defined in `packages/<service>/src/schemas/` (or app feature `schemas/` for app-only forms), used by forms, actions, and routes. Types derive from `z.infer`.
- **Server / Client Isolation (Strict)**:
  - In `packages/*`: ALL server-only code MUST live inside `src/server/`, every server module/barrel MUST declare `import "server-only"`, and `package.json` MUST expose it ONLY via `"./server"` (never from root `.` or client entrypoints).
  - In `apps/<app>/src/lib/`: strictly server-only files MUST end in `.server.ts` AND declare `import "server-only"`.
  - Files shared by client and server stay plain `.ts` without `server-only`, server secrets, or `@repo/database/server`.

## Layering & Logic Placement

Core placement rules live in `.ai/structure.md` (`## Logic Placement`). Summary:

```
apps/<app>
  ├── Server Components ─┐
  ├── Server Actions    ─┼─► @repo/<service>/server (core logic, authz, throws AppError) ─► @repo/database/server
  ├── REST route.ts     ─┤
  └── Webhook/Cron      ─┘
```

- Actions and routes in `apps/<app>` are thin adapters. NEVER put business logic, SQL, or authorization decisions in them. (Example: OTP generation, hashing, rate/expiry checks, and verification live in `packages/auth/src/server/`; the Next.js `"use server"` action in `apps/main` only validates input, calls `@repo/auth/server`, and returns the DTO.)
- `apps/<app>/src/app/api/` is optional. MUST check `settings.api_routes` in `@repo/config`. Create REST API routes only when `settings.api_routes` is `true` or explicitly requested.
- Default adapter: server actions in `apps/<app>` via `next-safe-action` (`@/lib/safe-action.server.ts`).

## Error Policy (Immutable Single Pipeline)

- MUST follow one immutable error pipeline everywhere (cannot be changed by any setting):
  1. Package `server/` services throw `AppError` with a stable `ErrorCode` (`@repo/core/errors`).
  2. App Server Actions map `AppError` via `handleServerError` in `apps/<app>/src/lib/safe-action.server.ts` to `{ code, message }`.
  3. App API routes map `AppError` via `route()` / `publicRoute()` in `apps/<app>/src/lib/http/route.server.ts` to `ApiResult<T>`.
  4. App UI handles unexpected crashes via `apps/<app>/src/app/error.tsx` and `apps/<app>/src/app/global-error.tsx`.
- Unexpected failures are logged with `requestId` and returned as generic `INTERNAL`.
- NEVER swallow errors. Catch only to translate, add context, or clean up, then rethrow.
- Error codes are a public API. Adding is fine; renaming or removing is a breaking change.
- NEVER return stack traces, SQL, file paths, or provider error text to clients.

## Security

- MUST authorize on every resource access inside `packages/<service>/src/server/`. PREFER 404 over 403 for resources the caller must not know exist.
- MUST validate everything from outside: body, query, params, headers, cookies, webhook payloads, env.
- Secrets only in env, validated at boot in a server-only env module (`@repo/config/server` or app `env.server.ts`) and declared in `turbo.json`. NEVER log secrets, tokens, passwords, OTPs, or full payment/personal data.
- MUST whitelist update fields (`.strict()` schemas) to prevent mass assignment. NEVER spread request bodies into DB writes.
- Hash passwords, OTPs, and API keys. Use constant-time comparison (`crypto.timingSafeEqual`) for secrets.
- Validate outbound URLs fetched for users (SSRF): allowlist hosts, block private IP ranges.
- MUST send security headers via `apps/<app>/next.config.ts`. Reference: `.ai/backend/api-routes.md`.

## Data Formats

- ISO-8601 UTC strings for dates; string IDs (UUID or ULID); money as integer minor units plus currency code (NEVER floats); camelCase fields in JSON responses.
- MUST return serializable DTOs from `packages/<service>/src/server/`, NEVER raw DB rows, class instances, or raw `Date` objects.

## Database Rules (Summary)

Full rules in `.ai/db/`: wrap multi-step writes in a transaction, enforce invariants with DB constraints, index filtered/sorted/joined columns, and use the pooled client in `@repo/database/server`.

## Observability

- Every request and action gets a `requestId` and one structured JSON log line (`method`, `path`, `status`, `ms`, `userId`) via `@repo/core/logger`.
- Log output is controlled globally by `settings.logging_enabled` and `settings.logging_envs` in `@repo/config` (and runtime `configureLogger()`).
- Log levels: `error` for unexpected failures only, `warn` for suspicious but handled, `info` for lifecycle, `debug` for local.

## Change Control

- Treat shared core utilities (`@repo/core/errors`, `@repo/core/http`, app `safe-action.server.ts`, `route.server.ts`, `@repo/database/server`) as protected: changes need careful review.
- Additive-only changes to responses and error codes. Deprecate for one version before removing.
- MUST keep one way to do each thing. NEVER add a second validation approach, error type, or response shape.

## Definition of Done

- [ ] Input validated with a `.strict()` Zod schema; auth and per-resource authorization present.
- [ ] Core logic in `packages/<service>/src/server/` with `import "server-only"`; app adapter is thin; only serializable DTOs returned.
- [ ] Package `package.json` exposes server code ONLY via `"./server"`.
- [ ] Errors are `AppError`; no raw error leaks; logs carry `requestId`.
- [ ] List endpoints cursor-paginated up to `settings.max_list_limit`; DB indexes exist.
- [ ] Side-effecting endpoints use idempotency keys where retries are unsafe.
- [ ] `pnpm check-types`, `pnpm lint`, and relevant tests pass.

## Anti-patterns

- Authorization only in UI, proxy, or app action -> MUST authorize per-resource in `packages/<service>/src/server/`.
- Business logic in app actions or `route.ts` -> MUST move to `packages/<service>/src/server/`.
- Putting `"use server"` actions inside `packages/*` -> actions belong in `apps/<app>/`.
- Exposing `src/server/*` from a package's root `.` export -> MUST isolate under `"./server"`.
- Fetching own `/api` from Server Components -> call `@repo/<service>/server` directly.
- Returning raw DB rows -> return DTOs.
- `catch {}` that hides errors -> rethrow or translate.
- Offset pagination on large tables -> use cursor pagination.
- Money as floats -> integer minor units.
- Parsing webhook JSON before verifying signature -> verify first (see `.ai/backend/webhooks-cron.md`).
- Unbounded `limit` on lists -> enforce `settings.max_list_limit` from `@repo/config`.
- Trusting `x-forwarded-for` without a trusted proxy -> validate.
- Per-request DB clients -> use `@repo/database/server`.
