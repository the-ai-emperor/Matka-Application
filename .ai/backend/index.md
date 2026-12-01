# Backend Instructions

Read when: any task involving server-side code — package service APIs (`packages/<service>/src/server/`), server actions, API routes, webhooks, cron jobs, or server utilities.
Skip when: tasks that only touch UI components, styles, or client-side code.

## Monorepo Split

- **Domain / Service Core (`packages/<service>/src/server/` -> `@repo/<service>/server`)**: Business logic, per-resource authorization, transactions, DB queries (via `@repo/database/server`), DTO mappers, external integrations (e.g. `createUser`, `sendOtp`, `verifyOtp`). Strictly `import "server-only"`; zero Next.js request imports.
- **App Adapters (`apps/<app>/src/`)**: Next.js `"use server"` actions, REST `route.ts` handlers, webhook receivers, cron endpoints. Thin adapters that read session/request, validate with shared schemas, call `@repo/<service>/server`, revalidate cache tags, and return DTOs.

## Files

- [.ai/backend/rules.md](.ai/backend/rules.md) — architecture, layering, server/client package boundary, immutable error policy, security, observability, change control, definition of done, anti-patterns.
- [.ai/backend/services.md](.ai/backend/services.md) — package `server/` layer rules, authorization, transactions, cursor pagination, DTOs, idempotency, service file pattern.
- [.ai/backend/actions.md](.ai/backend/actions.md) — app-level server action rules, `next-safe-action` client setup, action file pattern, wiring into components.
- [.ai/backend/api-routes.md](.ai/backend/api-routes.md) — app-level REST route handler rules and route wrapper pattern.
- [.ai/backend/webhooks-cron.md](.ai/backend/webhooks-cron.md) — webhook signature verification, idempotent event claiming, `after()`, and `CRON_SECRET` cron handlers.

## Canonical Shared & App Utilities

_(Scaffold on demand when adding the first backend feature or service package.)_

- **Shared cross-package core (`packages/core` / `@repo/core`)**:
  - `@repo/core/errors` — shared `AppError`, `Err`, `ERROR_STATUS`.
  - `@repo/core/http` — shared `ApiResult`, `ActionError`, `Page`, `pageQuery`, `encodeCursor`, `decodeCursor`, `MAX_LIST_LIMIT` (reads `settings.max_list_limit` from `@repo/config`).
  - `@repo/core/logger` — shared global logger wrapper controlled by `settings.logging_enabled` and `settings.logging_envs`.
  - `@repo/core/server` — (`import "server-only"`) shared server helpers such as `withIdempotency`.
- **Database server (`packages/database/src/server/` -> `@repo/database/server`)**:
  - `db` pooled client, transaction helper, `mapDbError` (`import "server-only"`).
- **App Next.js adapters (`apps/<app>/src/lib/`)**:
  - `src/lib/safe-action.server.ts` — server-only `next-safe-action` client (`actionClient`, `authedAction`).
  - `src/lib/http/route.server.ts` — server-only route wrapper (`route()`, `publicRoute()`, parsing, auth, envelope).
  - `src/lib/http/webhook.server.ts` — server-only HMAC verification helper (`verifyHmac`).

## Task -> Files

| Task                             | Load                                                                                            |
| -------------------------------- | ----------------------------------------------------------------------------------------------- |
| New package service API          | `rules.md` -> `services.md` -> `.ai/packages.md` -> `@repo/core/errors`                         |
| New server action in `apps/*`    | `rules.md` -> `actions.md` -> `apps/<app>/src/lib/safe-action.server.ts`                        |
| New API route in `apps/*`        | `rules.md` -> `api-routes.md` -> `apps/<app>/src/lib/http/route.server.ts`                      |
| New webhook or cron handler      | `rules.md` -> `webhooks-cron.md`                                                                |
| Modify existing server code      | `rules.md` -> relevant topic file                                                               |
| Add error handling               | `rules.md` (error policy) -> `@repo/core/errors`                                                |
| Service + app action together    | `rules.md` -> `services.md` -> `actions.md`                                                     |
| Full domain package server setup | `.ai/packages.md` -> `rules.md` -> `services.md` -> `actions.md` -> `api-routes.md` (if needed) |

## Note

- Monorepo structure and server/client boundaries: `.ai/structure.md` and `.ai/packages.md`.
- Database queries and schema: `.ai/db/`.
- Frontend consumption of actions/APIs and package components: `.ai/frontend/`.
