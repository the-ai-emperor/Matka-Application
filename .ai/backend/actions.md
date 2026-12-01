# Server Actions (`apps/<app>/`)

Read when: creating or editing Next.js `"use server"` server actions in an app (e.g., `apps/main/src/features/<name>/actions/`).
Skip when: writing core service logic in `packages/<service>/src/server/` (use `.ai/backend/services.md`), API routes (use `.ai/backend/api-routes.md`), or database schema (use `.ai/db/`).

## Rules

- Server actions live **in the consuming app (`apps/<app>/`)**, NEVER inside `packages/*`. Core logic (e.g., `sendOtp`, `verifyOtp`, `createUser`) lives in `packages/<service>/src/server/` and is called by the app's server action.
- MUST use actions for mutations only. Fetch data in Server Components (except permitted interactive client reads).
- MUST create every action through the shared app client (`actionClient` or `authedAction` from `@/lib/safe-action.server.ts`). NEVER export a bare `"use server"` function.
- MUST validate all input with Zod via `.inputSchema()`. Use `.trim()`, `.max()`, enums, and `.strict()` from `@repo/<service>/schemas` (or app feature `schemas/`).
- MUST authenticate and authorize inside the action/service path. Ownership and role checks happen in `packages/<service>/src/server/`, per resource.
- MUST keep actions thin: parse, call `@repo/<service>/server`, revalidate, return a DTO. No DB calls and no business logic in the action file.
- MUST name every action with `.metadata({ name: "domain.verb" })`.
- MUST handle errors through the client's `handleServerError`. Services throw `AppError`. Unknown errors are logged and returned as `INTERNAL`.
- MUST return serializable DTOs, NEVER DB rows.
- MUST revalidate precisely and only on success (`revalidateTag(tag, "max")` or `updateTag(tag)` in Next.js 16 over `revalidatePath`).
- `redirect()` and `notFound()` throw. Call them outside `try/catch`, or rethrow with `unstable_rethrow(err)` from `next/navigation`. `next-safe-action` already handles them.
- A `"use server"` file may only export async functions. MUST put schemas, types, and constants in separate files (`packages/<service>/src/schemas/` or feature `schemas/`).
- MUST block double submits: disable the button with `isExecuting`. For payments and other unsafe retries, also use an idempotency key.
- NEVER use actions for large uploads (default body limit is 1 MB). Use presigned upload URLs.
- Behind a proxy or custom domain, set `serverActions.allowedOrigins` in `apps/<app>/next.config.ts`. NEVER disable Next.js Origin check.
- NEVER use inline `"use server"` functions that close over secrets or large data. Closed-over values are serialized to the client.

## File Placement

```
packages/<service>/src/
  schemas/<domain>.schema.ts     # Shared Zod schemas (client + server)
  server/                        # Core business logic (e.g. verify-otp.ts, create-user.ts)

apps/<app>/src/features/<name>/
  actions/<domain>.actions.ts    # "use server" file — thin Next.js adapters only
  components/                    # Wires app actions into @repo/<service>/components/* or @repo/ui
```

## Pattern

### Schema file (in `packages/<service>/src/schemas/`)

```ts
// packages/auth/src/schemas/otp.schema.ts
import { z } from "zod";

export const verifyOtpSchema = z
  .object({
    phone: z.string().trim().min(10).max(15),
    code: z.string().trim().length(6),
  })
  .strict();

export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
```

### Action file (in `apps/<app>/src/features/<name>/actions/`)

```ts
// apps/main/src/features/auth/actions/auth.actions.ts
"use server";

import { revalidateTag } from "next/cache";
import { actionClient, authedAction } from "@/lib/safe-action.server";
import { verifyOtpSchema } from "@repo/auth/schemas";
import * as authService from "@repo/auth/server";

export const verifyOtpAction = actionClient
  .metadata({ name: "auth.verifyOtp" })
  .inputSchema(verifyOtpSchema)
  .action(async ({ parsedInput }) => {
    const dto = await authService.verifyOtp(parsedInput);
    revalidateTag(`user:${dto.userId}`, "max");
    return dto;
  });
```

### Client consumption

When a UI form lives in `packages/<service>/src/components/`, it MUST remain unaware of app server actions and accept an `onSubmit` / `action` callback prop. The app wires the action to the package component:

```tsx
// apps/main/src/features/auth/components/otp-verify-section.tsx
"use client";

import { useAction } from "next-safe-action/hooks";
import { verifyOtpAction } from "@/features/auth/actions/auth.actions";
import { OtpVerifyCard } from "@repo/auth/components/otp-verify-card";
import { toast } from "@repo/ui/components/ui/sonner";

export function OtpVerifySection({ phone }: { phone: string }) {
  const { executeAsync, isExecuting, result } = useAction(verifyOtpAction, {
    onSuccess: () => toast.success("Verified"),
    onError: ({ error }) => {
      if (error.serverError?.code === "UNAUTHORIZED") {
        toast.error(error.serverError.message);
      }
    },
  });

  return (
    <OtpVerifyCard
      phone={phone}
      isSubmitting={isExecuting}
      serverError={result.serverError?.message}
      onVerify={async (input) => {
        await executeAsync(input);
      }}
    />
  );
}
```

## Safe-Action Client Setup (`apps/<app>/src/lib/safe-action.server.ts`)

- Lives at `apps/<app>/src/lib/safe-action.server.ts` and declares `import "server-only"`.
- Exports `actionClient` (public actions) and `authedAction` (authenticated; resolves session user and passes `ctx.user` to `@repo/<service>/server`).
- `handleServerError` maps `AppError` to `{ code, message }`, logs unknowns as `INTERNAL`.
- Timing middleware logs action name, success, and duration via `@repo/core/logger`.

## Pitfalls

- Exporting `"use server"` functions from `packages/*` -> keep Server Actions inside `apps/<app>/`.
- Exporting a bare `"use server"` function -> always go through `apps/<app>/src/lib/safe-action.server.ts`.
- Putting Zod schemas in the `"use server"` file -> move to `packages/<service>/src/schemas/` (or app feature `schemas/`).
- DB queries or business logic in the action -> move to `packages/<service>/src/server/`.
- `revalidatePath("/")` or single-arg `revalidateTag(tag)` -> use `revalidateTag(tag, "max")` or `updateTag(tag)`.
- Missing `.strict()` on input schemas -> enables mass assignment.
- Forgetting `disabled={isExecuting}` -> double submits.
