# API Routes (`apps/<app>/src/app/api/`)

Read when: creating or editing REST route handlers in `apps/<app>/src/app/api/`.
Skip when: writing server actions (use `.ai/backend/actions.md`), writing webhooks or cron jobs (use `.ai/backend/webhooks-cron.md`), or writing package service logic (use `.ai/backend/services.md`).

## When to Create API Routes

- MUST check `settings.api_routes` in `@repo/config` before creating any REST API route.
- Create REST API routes ONLY when `settings.api_routes` is `true`, OR user explicitly requests it, OR the endpoint serves external clients / mobile apps / webhooks / cron.
- Default for internal mutations: use server actions in `apps/<app>/`. NEVER create an API route when a server action suffices.
- If `settings.api_routes` is `false`, remove unused API routes before production release.

## REST Rules

- MUST version every path: `/api/v1/...`. Within a version, changes are additive only. A breaking change means `/v2`.
- Resource URLs: plural nouns, kebab-case, no verbs (`/orders/{id}/items`). Max two levels of nesting. Non-CRUD actions are sub-resources: `POST /orders/{id}/cancel`.
- Methods: GET read (safe, no side effects), POST create or action, PUT replace, PATCH partial update, DELETE remove (idempotent).
- Status codes: 200 OK, 201 created, 202 accepted (async work), 204 no content, 400 malformed, 401 unauthenticated, 403 forbidden, 404 not found, 409 conflict, 413 too large, 415 wrong content type, 422 validation, 500 internal, 503 unavailable.
- MUST use one envelope everywhere (`ApiResult<T>`: `ok`, `data` or `error`, `requestId`). Reference: `@repo/core/http`.
- MUST validate params, query, and body with `.strict()` Zod schemas. Query values are strings: use `z.coerce`.
- Auth is on by default. `route()` requires auth; `publicRoute()` is the explicit opt-out. Use `Authorization: Bearer` for other clients. NEVER put tokens in URLs. Store API keys hashed.
- MUST authorize per resource in `packages/<service>/src/server/`. Return 404, not 403, for resources the caller must not know exist.
- Pagination is cursor-based: `limit` max comes from `settings.max_list_limit` (`@repo/config` -> `@repo/core/http`), response `{ items, nextCursor }`. Whitelist sortable and filterable fields.
- Idempotency: accept an `Idempotency-Key` header on POSTs with side effects (payments, orders, emails).
- Data formats: ISO-8601 UTC strings, string IDs, money as integer minor units + currency code, camelCase fields.
- MUST return DTOs only. NEVER leak internal columns, hashes, or stack traces.
- Caching: authenticated responses are `Cache-Control: private, no-store` (set by the wrapper).
- MUST require `Content-Type: application/json` on bodies and enforce body size limit (handled by `apps/<app>/src/lib/http/route.server.ts`).
- CORS: same-origin by default. For other origins use an explicit allowlist, NEVER `*` with credentials, and export `OPTIONS`.
- Operational probes: `GET /api/health` (liveness, no DB) and `GET /api/ready` (DB connectivity check).
- NEVER throw raw errors out of a handler. Always go through `apps/<app>/src/lib/http/route.server.ts`.

## File Placement

```
apps/<app>/src/app/api/
  health/route.ts              # liveness (no DB)
  ready/route.ts               # readiness (DB check)
  auth/[...all]/route.ts       # optional auth library catch-all
  webhooks/[provider]/route.ts # webhook handlers -> .ai/backend/webhooks-cron.md
  cron/[job]/route.ts          # cron triggers -> .ai/backend/webhooks-cron.md
  v1/
    <resource>/route.ts        # list + create
    <resource>/[id]/route.ts   # get + update + delete
```

- Handler contract: authenticate -> parse input with `@repo/<service>/schemas` -> call `@repo/<service>/server` -> return via `route()` wrapper (`@/lib/http/route.server`).
- NEVER put business logic or SQL in `route.ts`.

## Pattern: REST Routes

```ts
// apps/main/src/app/api/v1/projects/route.ts
import { route } from "@/lib/http/route.server";
import { pageQuery } from "@repo/core/http";
import { createProjectSchema } from "@repo/projects/schemas";
import * as projectService from "@repo/projects/server";

export const GET = route({ query: pageQuery }, ({ query, user }) =>
  projectService.list(user, query),
);

export const POST = route(
  {
    body: createProjectSchema,
    status: 201,
  },
  ({ body, user }) => projectService.create(user, body),
);
```

```ts
// apps/main/src/app/api/v1/projects/[id]/route.ts
import { z } from "zod";
import { route } from "@/lib/http/route.server";
import * as projectService from "@repo/projects/server";

export const GET = route(
  { params: z.object({ id: z.string().uuid() }) },
  ({ params, user }) => projectService.getById(user, params.id),
);
```

## Security Headers (`apps/<app>/next.config.ts`)

Configure `poweredByHeader: false`, `serverActions.bodySizeLimit: "1mb"`, and security headers in `apps/<app>/next.config.ts`. Add `serverActions.allowedOrigins` in `next.config.ts` when deploying behind a custom domain or reverse proxy.

## Pitfalls

- Creating API routes when server actions suffice -> check `settings.api_routes` in `@repo/config` first.
- Business logic in `route.ts` -> move to `packages/<service>/src/server/`.
- Putting webhook or cron handlers together without reading `.ai/backend/webhooks-cron.md` -> always follow webhook signature + `CRON_SECRET` rules.
- Unbounded `limit` on list endpoints -> enforce `settings.max_list_limit`.
- `Cache-Control` not set on authenticated responses -> `apps/<app>/src/lib/http/route.server.ts` handles this, use it.
