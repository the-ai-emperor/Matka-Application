# Service Layer (`packages/<service>/src/server/`)

Read when: writing or editing core business logic in `packages/<service>/src/server/` (or app-local server helpers).
Skip when: writing app action adapters (use `.ai/backend/actions.md`), app route adapters (use `.ai/backend/api-routes.md`), or database schema (use `.ai/db/`).

## Rules

- MUST place all core domain/business logic in `packages/<service>/src/server/` (exported ONLY via `@repo/<service>/server`). App actions and routes are thin adapters that call these exposed service APIs (e.g. `createUser`, `sendOtp`, `verifyOtp`).
- Every file/barrel in `packages/<service>/src/server/` MUST declare `import "server-only";` at the top.
- Services NEVER import `next/server`, `next/headers`, `cookies()`, `"use server"`, or any Next.js request API.
- Services receive `user` (or caller context) explicitly as an argument. No hidden global auth inside services. This makes them testable and reusable across apps (`apps/main`, `apps/admin`), actions, routes, cron jobs, and CLI scripts.
- Services throw `AppError` for expected failures (`@repo/core/errors`). NEVER return HTTP concepts (status codes, headers).
- MUST return serializable DTOs, NEVER raw DB rows. Map DB rows to DTOs using mapper functions.
- MUST wrap multi-step writes in a transaction using `db.transaction(...)` from `@repo/database/server`.
- Repositories/queries hold all DB queries inside `packages/<service>/src/server/` (at 5+ query files, split into `src/server/queries/`).

## Authorization Pattern

- MUST authorize per resource in every service function. NEVER rely on app action/route-level auth alone.
- PREFER returning 404 over 403 for resources the caller must not know exist.
- For ownership checks: fetch the resource first, compare ownership, throw `Err.notFound()` if unauthorized.
- For role checks: use the `user.role` from the passed argument.

```ts
// packages/projects/src/server/get-project.ts
import "server-only";
import { Err } from "@repo/core/errors";
import type { AuthUser } from "@repo/auth/types";
import * as projectsRepo from "./queries/projects-repo";
import { toProjectDto } from "./mappers/project-mapper";
import type { ProjectDto } from "../types";

// Authorization: 404 hides existence
export async function getById(user: AuthUser, id: string): Promise<ProjectDto> {
  const p = await projectsRepo.findById(id);
  if (!p || p.orgId !== user.orgId) throw Err.notFound("Project");
  return toProjectDto(p);
}
```

## Transaction Pattern

```ts
import "server-only";
import { db } from "@repo/database/server";
import { Err } from "@repo/core/errors";

export async function transferOwnership(
  user: AuthUser,
  projectId: string,
  newOwnerId: string,
) {
  const project = await projectsRepo.findById(projectId);
  if (!project || project.ownerId !== user.id) throw Err.notFound("Project");

  await db.transaction(async (tx) => {
    await projectsRepo.updateOwner(tx, projectId, newOwnerId);
    await auditRepo.logTransfer(tx, user.id, newOwnerId, projectId);
  });

  return { transferred: true };
}
```

## Cursor Pagination Pattern

- MUST use cursor-based pagination for all list endpoints. NEVER use offset pagination on large tables.
- Fetch `limit + 1` rows to detect whether a next page exists.
- Cursor encodes the sort key(s) and ID, base64url-encoded.
- MUST require the DB index to match the cursor sort order.

```ts
import "server-only";
import { z } from "zod";
import { decodeCursor, encodeCursor, type Page } from "@repo/core/http";

export async function list(
  user: AuthUser,
  q: { limit: number; cursor?: string },
): Promise<Page<ProjectDto>> {
  const after = decodeCursor(
    q.cursor,
    z.object({ createdAt: z.string(), id: z.string() }),
  );
  const rows = await projectsRepo.listByOwner(user.id, {
    after,
    take: q.limit + 1,
  });
  const hasMore = rows.length > q.limit;
  const items = rows.slice(0, q.limit);
  const last = items.at(-1);
  return {
    items: items.map(toProjectDto),
    nextCursor:
      hasMore && last
        ? encodeCursor({ createdAt: last.createdAt.toISOString(), id: last.id })
        : null,
  };
}
```

## DTO Mapping Pattern

- MUST create mapper functions, NEVER return raw DB rows.
- Mapper converts DB types to serializable output (`Date` -> ISO string, removes internal columns like password/OTP hashes).
- Place mappers in `src/server/mappers/` when they grow beyond 1 file, otherwise inline in the service file.

```ts
function toProjectDto(row: ProjectRow): ProjectDto {
  return {
    id: row.id,
    name: row.name,
    visibility: row.visibility,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}
```

## Idempotency Pattern

- For operations with dangerous side effects (payments, emails, OTP dispatches, orders), MUST use an idempotency key.
- Claim first, then run. A check-then-insert is a race condition.
- The idempotency table in `packages/database` has `unique(user_id, key)`.
- `claim` is `INSERT ... ON CONFLICT DO NOTHING` returning whether it inserted.

```ts
import "server-only";
import { withIdempotency } from "@repo/core/server";

export async function chargeUser(
  user: AuthUser,
  input: ChargeInput,
  idempotencyKey: string | null,
) {
  return withIdempotency(
    user.id,
    idempotencyKey,
    hashInput(input),
    async () => {
      // ... perform the charge
      return chargeDto;
    },
  );
}
```

## File Structure (at Scale)

```
packages/<service>/src/server/
  index.ts                  # Server barrel: starts with `import "server-only"`, exports public service APIs
  create-user.ts            # One use-case per file when >5 functions
  send-otp.ts
  verify-otp.ts
  queries/                  # (at 5+ query files)
    find-user-by-id.ts
  commands/                 # (at 5+ write operations)
    update-user-profile.ts
  mappers/                  # (at 2+ mapper files)
    user-mapper.ts
  integrations/             # Third-party calls owned by this service (SMS, email, etc.)
    sms-client.ts
  internal/                 # Private helpers NOT exported from server/index.ts
    hash-otp.ts
```

- Start simple: one or two files. Split into sub-directories only at 5+ files of the same kind.
- All sub-paths inside `src/server/` are private. Apps and other packages import ONLY `@repo/<service>/server` (`src/server/index.ts`).
- `packages/<service>/package.json` MUST map `"./server": "./src/server/index.ts"` and NEVER export `src/server/*` from `.`, `./schemas`, `./types`, or `./components/*`.

## Pitfalls

- Putting `"use server"` inside `packages/<service>/src/server/` -> keep Next.js actions in `apps/<app>/`.
- Missing `import "server-only"` in `src/server/` -> risks leaking server logic or DB credentials into client bundles.
- Importing `cookies()` or `headers()` in a package service -> pass `user` / context as arguments.
- Returning raw DB rows -> always use a DTO mapper.
- Missing transaction on multi-step writes -> wrap in `db.transaction()`.
- Offset pagination -> use cursor-based.
- Authorization only at the app adapter level -> MUST check per-resource in `packages/<service>/src/server/`.
- Business logic scattered across app action and route files -> consolidate in `packages/<service>/src/server/`.
