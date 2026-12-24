import { Hono } from "hono";
import { envs } from "@repo/config";
import { logger } from "@repo/core/logger";
import { handleMxpayWebhook } from "@repo/transactions/server";
import type { AppEnv } from "../lib/types";

export const webhookRoutes = new Hono<AppEnv>();

function extractOrderId(body: Record<string, unknown>): string | null {
  const candidate = body.order_id ?? body.orderId;
  return typeof candidate === "string" && candidate.trim()
    ? candidate.trim()
    : null;
}

webhookRoutes.post("/mxpay", async (c) => {
  try {
    let orderId: string | null = null;
    const contentType = c.req.header("content-type") || "";
    const raw = await c.req.text().catch(() => "");

    if (contentType.includes("application/json")) {
      const parsed = JSON.parse(raw || "{}") as Record<string, unknown>;
      orderId = extractOrderId(parsed);
    } else {
      const params = new URLSearchParams(raw);
      orderId = params.get("order_id") || params.get("orderId");
    }

    if (!orderId) {
      return c.json({ received: true, note: "order_id missing" });
    }

    const result = await handleMxpayWebhook(orderId);
    return c.json(result);
  } catch (err) {
    logger.error("mxpay.webhook_error", {
      message: err instanceof Error ? err.message : String(err),
    });
    return c.json({ received: true });
  }
});

webhookRoutes.get("/mxpay", (c) => {
  const url = new URL(c.req.url);
  const orderId =
    url.searchParams.get("order_id") || url.searchParams.get("orderId");

  const baseUrl = (
    envs.SITE_URL.trim() ||
    envs.NEXT_PUBLIC_MAIN_SITE_URL.trim() ||
    url.origin
  ).replace(/\/$/, "");

  if (orderId) {
    void handleMxpayWebhook(orderId).catch((err) => {
      logger.error("mxpay.redirect_verify_error", {
        orderId,
        message: err instanceof Error ? err.message : String(err),
      });
    });
  }

  return c.redirect(`${baseUrl}/funds?deposit=success`, 302);
});
