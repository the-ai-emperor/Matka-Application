import { after, NextRequest, NextResponse } from "next/server";
import { envs } from "@repo/config";
import { logger } from "@repo/core/logger";
import { handleMxpayWebhook } from "@repo/transactions/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function extractOrderId(body: Record<string, unknown>): string | null {
  const candidate = body.order_id ?? body.orderId;
  return typeof candidate === "string" && candidate.trim()
    ? candidate.trim()
    : null;
}

export async function POST(req: NextRequest) {
  try {
    let orderId: string | null = null;
    const contentType = req.headers.get("content-type") || "";
    const raw = await req.text().catch(() => "");

    if (contentType.includes("application/json")) {
      const parsed = JSON.parse(raw || "{}") as Record<string, unknown>;
      orderId = extractOrderId(parsed);
    } else {
      const params = new URLSearchParams(raw);
      orderId = params.get("order_id") || params.get("orderId");
    }

    if (!orderId) {
      return NextResponse.json({ received: true, note: "order_id missing" });
    }

    const result = await handleMxpayWebhook(orderId);
    return NextResponse.json(result);
  } catch (err) {
    logger.error("mxpay.webhook_error", {
      message: err instanceof Error ? err.message : String(err),
    });
    // Respond 200 so MXPay does not trigger duplicate retry storms
    return NextResponse.json({ received: true });
  }
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const orderId =
    url.searchParams.get("order_id") || url.searchParams.get("orderId");

  const baseUrl = (
    envs.SITE_URL.trim() ||
    envs.NEXT_PUBLIC_MAIN_SITE_URL.trim() ||
    url.origin
  ).replace(/\/$/, "");

  if (orderId) {
    after(async () => {
      try {
        await handleMxpayWebhook(orderId);
      } catch (err) {
        logger.error("mxpay.redirect_verify_error", {
          orderId,
          message: err instanceof Error ? err.message : String(err),
        });
      }
    });
  }

  return NextResponse.redirect(`${baseUrl}/funds?deposit=success`, 302);
}
