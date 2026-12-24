import { Hono } from "hono";
import { envs } from "@repo/config";
import {
  checkPaymentStatusSchema,
  createDepositOrderSchema,
  transactionIdSchema,
} from "@repo/transactions/schemas";
import * as transactionsService from "@repo/transactions/server";
import { ok, parseJsonBody } from "../../lib/http";
import type { AppEnv } from "../../lib/types";
import { requireUser } from "../../middleware/auth";

export const paymentsV1Routes = new Hono<AppEnv>();

paymentsV1Routes.use("*", requireUser);

function resolveAppOrigin(originHeader?: string | null): string {
  const trimmed = originHeader?.trim();
  if (trimmed && /^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/\/$/, "");
  }
  return (
    envs.SITE_URL.trim() ||
    envs.NEXT_PUBLIC_MAIN_SITE_URL.trim() ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

paymentsV1Routes.get("/:id", async (c) => {
  const user = c.get("user")!;
  const { id } = transactionIdSchema.parse({ id: c.req.param("id") });
  const session = await transactionsService.getUserDepositTransactionById(
    user,
    id,
  );
  return ok(c, session);
});

paymentsV1Routes.post("/orders", async (c) => {
  const user = c.get("user")!;
  const body = await parseJsonBody(c, createDepositOrderSchema);
  const appOrigin = resolveAppOrigin(c.req.header("origin"));
  const order = await transactionsService.createOrResumeDepositOrder(user, {
    ...body,
    appOrigin,
  });
  return ok(c, order, { status: 201 });
});

paymentsV1Routes.post("/status", async (c) => {
  const user = c.get("user")!;
  const body = await parseJsonBody(c, checkPaymentStatusSchema);
  const result = await transactionsService.checkUserPaymentStatus(user, body);
  return ok(c, result);
});

