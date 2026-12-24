# Hono API App Setup (`apps/api`) — Design

**Date:** 2026-12-24
**Status:** Draft (awaiting approval)
**Size:** Small foundational setup (phase 1 of Next.js SSR -> API migration)

## Intent & Why

We are migrating server-side logic out of `apps/main` and `apps/admin` (currently Next.js SSR / Server Actions) into a dedicated backend app (`apps/api`) built with **Hono** inside this monorepo. Once the full API is migrated, the Next.js apps will eventually switch to `output: "export"`.

This first phase sets up `apps/api` on **Node.js (port 3004)** with clean foundations and migrates **only the public read APIs**.

## Goals

- Scaffold `apps/api` as a workspace package (`api`) following monorepo conventions (`@repo/typescript-config`, `@repo/eslint-config`, `turbo.json`).
- Run locally and in Node production via `@hono/node-server` on port `3004` (configurable via `PORT`).
- Keep the Hono app core (`src/app.ts`) pure Web Fetch / runtime-agnostic so we can later add a Cloudflare Workers entrypoint (`wrangler.jsonc`) with zero route or middleware rewrites.
- Reuse existing `@repo/*` domain packages (`@repo/markets/server`, `@repo/settings/server`, `@repo/database/server`, `@repo/core/*`) as the single source of truth for schema and business logic.
- Match the existing `@repo/core/http` `ApiResult<T>` response envelope (`{ ok: true, data, requestId }` / `{ ok: false, error: { code, message }, requestId }`), error sanitization, and `Cache-Control` behavior.
- Expose health/readiness probes and the 6 existing public APIs:
  - `GET /api/health` — liveness (no DB)
  - `GET /api/ready` — DB connectivity check (`SELECT 1`)
  - `GET /api/v1/landing`
  - `GET /api/v1/markets`
  - `GET /api/v1/charts` (`?id=<marketId>`)
  - `GET /api/v1/game-rates`
  - `GET /api/v1/live-users`
  - `GET /api/v1/settings`

## Non-Goals (Phase 1)

- Do **not** migrate auth endpoints (`/api/v1/auth/*` or admin auth) yet — next phase.
- Do **not** migrate authenticated endpoints (`profile/*`, `referrals`), webhooks (`webhooks/mxpay`), admin routes, or Server Actions yet.
- Do **not** modify `apps/main`, `apps/admin`, `apps/mobile`, or `apps/landing` or set `output: "export"` yet.
- Do **not** add Cloudflare Workers / Wrangler configuration yet.

## Anti-Goals

- Do not duplicate DB schema, Drizzle queries, or domain logic inside `apps/api`.
- Do not couple Hono route handlers or middleware to Node-only APIs (`node:fs`, `node:http`, `process.loadEnvFile`) — isolate Node boot/env loading strictly inside `src/index.ts` and `src/lib/load-env.ts`.
- Do not leak raw errors, stack traces, or internal DB details in API responses.
- Do not allow CORS `*` with `credentials: true`.

## Constraints

- Workspace packages (`@repo/database`, `@repo/markets`, `@repo/settings`, etc.) export TypeScript source directly and include `import "server-only";`. Running under Node requires `--conditions=react-server` (via `tsx` for dev/start) so `"server-only"` resolves cleanly.
- `turbo.json` must declare any new env vars read by `apps/api` (`PORT`, `API_CORS_ORIGINS`) so `eslint-plugin-turbo` (`turbo/no-undeclared-env-vars`) passes.
- Only `hono` and `@hono/node-server` need to be added as runtime dependencies (`tsx` is already in the workspace lockfile).

## Approaches Considered

1. **Dual-ready (Node + Cloudflare Workers now):** Extra `src/worker.ts` and `wrangler.jsonc` immediately. *Skipped for now* — user wants Node.js setup first and will decide deployment target later.
2. **Node.js only with runtime-agnostic `src/app.ts` (Chosen):** `@hono/node-server` on port `3004` in `src/index.ts`, with pure Web Fetch Hono routes/middleware in `src/app.ts`. Cleanest setup today while keeping Cloudflare Workers trivial to add later.
3. **Cloudflare Workers only (`wrangler dev --port 3004`):** *Rejected* — user explicitly asked for a Node.js setup first.

## Design Decisions

**Decided by user:**
- Lives at `apps/api` inside the monorepo.
- Port `3004`.
- Node.js runtime setup first; defer Cloudflare Workers vs traditional server decision.
- Public APIs only for now; auth and all other migrations come in later phases.
- Do not switch Next.js apps to `output: "export"` yet.

**Our calls (check while reading):**
- **Envelope & helpers:** Reuse `@repo/core/errors`, `@repo/core/http` (`ApiResult<T>`), and `@repo/core/logger` with thin Hono helpers (`ok()`, `onError()`, `notFound()`).
- **Payload assembly:** Move the pure server payload builders currently in `apps/main/src/features/landing/landing.server.ts` (`getLandingPayload`, `getPublicSettingsPayload`, `getDefaultGameRatesPayload`, `LandingSupportConfig`, `PublicSettingsPayload`, `LandingPayload`) into `apps/api/src/lib/public-payloads.ts` without modifying `apps/main` (they only compose `@repo/markets/server` and `@repo/settings/server`, ~100 lines, avoiding unnecessary churn in `apps/main` during phase 1).
- **CORS:** Read optional `API_CORS_ORIGINS` comma-separated allowlist. For public read-only endpoints in phase 1, fall back to `*` (without `Allow-Credentials`) when unset, matching existing `apps/main` route behavior.
- **Security headers & caching:** Set `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and route-specific `Cache-Control` matching `apps/main` (`public, max-age=15/30/60, stale-while-revalidate=...`; `private, no-store` on errors and probes).
- **Node env loading:** In `src/index.ts` (before importing `app` or hitting DB), load root `.env.<NODE_ENV>.local`, `.env.local`, `.env.<NODE_ENV>`, `.env` via `process.loadEnvFile` when in non-production (or if `DB_URL` is unset), matching the repo's root `.env*` convention.
- **Auth readiness (no routes yet):** Leave a clean `src/middleware/` boundary and `AppVariables` type (`{ requestId: string }`) in `src/lib/types.ts` ready to add `user`/`admin` context during the auth phase. No auth endpoints or auth middleware logic are added in phase 1.
- **Node runner:** Use `tsx --conditions=react-server` for `dev` (with `watch`) and `start` scripts; verify `check-types` (`tsc --noEmit`), `lint`, and a clean `build` check.

## File Layout

```
apps/api/
├── package.json
├── tsconfig.json
├── eslint.config.mjs
└── src/
    ├── index.ts                 # Node entrypoint: load env, serve app on PORT (3004)
    ├── app.ts                   # Pure Web Fetch Hono app, middleware, error handler, routes
    ├── lib/
    │   ├── load-env.ts          # Node-only root .env* loader
    │   ├── types.ts             # Hono AppEnv / Variables types (requestId)
    │   ├── http.ts              # ok() ApiResult helper, cache headers, error mapping
    │   └── public-payloads.ts   # Composes @repo/markets/server & @repo/settings/server
    └── routes/
        ├── health.ts            # GET /api/health, GET /api/ready
        └── v1/
            └── public.ts        # GET /landing, /markets, /charts, /game-rates, /live-users, /settings
```

Root changes (minimal):
- `package.json`: add `"api": "turbo run dev --filter=api"`
- `turbo.json`: add `PORT`, `API_CORS_ORIGINS` to `globalEnv`

## Left to the Builder

- Exact `hono` and `@hono/node-server` patch versions installed via `pnpm`.
- Graceful shutdown (`SIGINT`/`SIGTERM`) in `src/index.ts`.
- Verification of all 8 endpoints against a live local server (or mocked/real DB depending on local DB availability).

