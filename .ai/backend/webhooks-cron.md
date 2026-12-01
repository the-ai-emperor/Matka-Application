# Webhooks & Cron Jobs (Server-Side)

Read when: creating or editing webhook receivers (`apps/<app>/src/app/api/webhooks/[provider]/route.ts`) or scheduled cron handlers (`apps/<app>/src/app/api/cron/[job]/route.ts`).
Skip when: writing standard REST API routes (use `.ai/backend/api-routes.md`) or server actions (use `.ai/backend/actions.md`).

## When to Create

- Create webhook or cron endpoints **only on demand** when a feature integrates a third-party webhook provider (e.g., Stripe, Razorpay, Resend) or scheduled background work.
- When the first webhook provider is added, scaffold `apps/<app>/src/lib/http/webhook.server.ts` (`verifyHmac`, timing-safe compare) and a `webhook_events` table under `packages/database/src/schema/` so every provider shares one idempotent claim/audit pipeline (with service logic in `packages/<service>/src/server/`).

---

## Webhook Rules

- Webhooks are NOT part of the REST `ApiResult<T>` contract. Providers inspect the HTTP status code only.
- MUST read the raw body with `req.text()`. Parsing JSON before verification breaks HMAC signatures.
- MUST verify the signature (`crypto.timingSafeEqual`) and timestamp tolerance (if provided) before parsing JSON. Reject invalid signatures with `401`.
- MUST persist before processing: claim the event with a unique `(provider, event_id)` key (`INSERT ... ON CONFLICT DO NOTHING`) for idempotency, audit trail, and replay.
- Duplicates: if status is `done` or `processing`, return `200`. A `failed` or stale `pending` event may be reprocessed.
- MUST acknowledge fast: return `2xx` immediately and run processing inside Next.js `after()` (from `next/server`), or enqueue work for a cron worker.
- Handlers MUST be idempotent and tolerate out-of-order delivery.
- Status codes drive provider retries: `400` malformed payload, `401` bad signature, `200` accepted/duplicate/ignored, `500` only when provider retry is wanted.
- MUST exclude `/api/webhooks/**` from auth `proxy.ts` redirects and CSRF checks.
- MUST log `eventId` and `eventType` (never raw secrets or full sensitive payloads). Support secret rotation by checking current + previous secret during changeover.

### Pattern: Webhook Handler

```ts
// apps/main/src/app/api/webhooks/[provider]/route.ts
import { after, NextRequest, NextResponse } from "next/server";
import { verifyHmac } from "@/lib/http/webhook.server";
import { serverEnv } from "@repo/config/server";
import { logger } from "@repo/core/logger";
import * as webhookService from "@repo/billing/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (
    !verifyHmac(
      raw,
      req.headers.get("x-signature"),
      serverEnv.PROVIDER_WEBHOOK_SECRET,
    )
  ) {
    return new NextResponse(null, { status: 401 });
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return new NextResponse(null, { status: 400 });
  }

  const parsed = eventSchema.safeParse(json);
  if (!parsed.success) return new NextResponse(null, { status: 400 });
  const event = parsed.data;

  const state = await webhookService.claimEvent(
    "provider",
    event.id,
    event.type,
    raw,
  );
  if (state === "done" || state === "processing") {
    return NextResponse.json({ received: true });
  }

  after(async () => {
    try {
      await webhookService.handleProviderEvent(event);
      await webhookService.markDone("provider", event.id);
    } catch (err) {
      logger.error("webhook.failed", {
        err,
        eventId: event.id,
        type: event.type,
      });
      await webhookService.markFailed("provider", event.id);
    }
  });

  return NextResponse.json({ received: true });
}
```

---

## Cron Job Rules

- Route path: `apps/<app>/src/app/api/cron/[job]/route.ts`.
- MUST authenticate every cron request before running any job logic:
  - Read `Authorization: Bearer <secret>` header.
  - Validate `CRON_SECRET` in the server-only env module (`@repo/config/server` or app `env.server.ts`) and declare `CRON_SECRET` in `turbo.json`.
  - Compare with `crypto.timingSafeEqual` (pad/check byte length first so timing-safe compare never throws on length mismatch). Return `401` on failure.
- MUST exclude `/api/cron/**` from user session auth in `proxy.ts` (cron runners authenticate with `CRON_SECRET`, not browser cookies).
- MUST keep cron handlers idempotent and bounded (process batches with cursor/limit, never unbounded table scans).
- Place all business logic inside the owning service package's `src/server/`; keep `route.ts` as a thin auth + call + log adapter.
- MUST wrap unexpected failures cleanly and log `{ job, requestId, ms, err }` via `@repo/core/logger`.

### Pattern: Cron Handler

```ts
// apps/main/src/app/api/cron/cleanup-drafts/route.ts
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { serverEnv } from "@repo/config/server";
import { logger } from "@repo/core/logger";
import * as cleanupService from "@repo/core/server";

function isAuthorizedCron(authHeader: string | null): boolean {
  const expected = `Bearer ${serverEnv.CRON_SECRET}`;
  if (!authHeader) return false;
  const a = Buffer.from(authHeader, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  if (!isAuthorizedCron(req.headers.get("authorization"))) {
    return new NextResponse(null, { status: 401 });
  }
  const started = performance.now();
  const result = await cleanupService.runDraftCleanup();
  logger.info("cron.completed", {
    job: "cleanup-drafts",
    ms: Math.round(performance.now() - started),
  });
  return NextResponse.json({ ok: true, data: result });
}
```

## Pitfalls

- Parsing webhook JSON before verifying signature -> always `req.text()` first.
- Leaving `/api/cron/*` unauthenticated -> always verify `CRON_SECRET` with `timingSafeEqual`.
- Blocking webhook HTTP responses on slow external calls -> ACK `200` and run work in `after()`.
- Business logic inside `route.ts` -> move to `packages/<service>/src/server/`.
