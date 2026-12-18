import "server-only";
import { getMxpayEnvs } from "@repo/config/server";
import { Err } from "@repo/core/errors";
import { sanitizePaymentUrl } from "../../utils";

const TIMEOUT_MS = 10_000;

export interface MxpayCreateOrderResponse {
  status: boolean;
  message: string;
  data?: {
    order_id: string;
    link_token: string;
    payment_url: string;
    provider: string;
    merchant_account_id: string;
    account_label: string;
    template: string;
    expires_at: string;
    [key: string]: unknown;
  };
}

export interface MxpayOrderStatusResponse {
  status: boolean;
  message: string;
  data?: {
    order_id: string;
    txn_status: string;
    amount: string;
    utr?: string;
    gateway_txn?: string;
    paid_at?: string;
    error_code?: string;
    error_description?: string;
    [key: string]: unknown;
  };
}

export interface CreateMxpayOrderParams {
  amountRupees: number;
  callbackUrl: string;
  redirectUrl: string;
  customerMobile: string;
  remark1: string;
}

async function callMxpayEndpoint<T>(
  path: string,
  body: Record<string, unknown>,
): Promise<T> {
  const { MXPAY_API_KEY, MXPAY_BASE_URL, MXPAY_FALLBACK_URL } = getMxpayEnvs();
  const primaryBase = MXPAY_BASE_URL.replace(/\/$/, "");

  const attempt = async (baseUrl: string): Promise<T> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(`${baseUrl}${path}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": MXPAY_API_KEY,
          Authorization: `Bearer ${MXPAY_API_KEY}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw Err.internal(
          `Payment gateway HTTP ${response.status}${text ? `: ${text.slice(0, 120)}` : ""}`,
        );
      }
      return (await response.json()) as T;
    } finally {
      clearTimeout(timer);
    }
  };

  try {
    return await attempt(primaryBase);
  } catch (primaryErr) {
    const fallbackBase = MXPAY_FALLBACK_URL?.replace(/\/$/, "");
    if (fallbackBase && fallbackBase !== primaryBase) {
      return await attempt(fallbackBase);
    }
    throw primaryErr;
  }
}

export async function createMxpayOrder(
  params: CreateMxpayOrderParams,
): Promise<MxpayCreateOrderResponse> {
  const response = await callMxpayEndpoint<MxpayCreateOrderResponse>(
    "/api/public/v1/order/create",
    {
      amount: params.amountRupees.toFixed(2),
      callback_url: params.callbackUrl,
      redirect_url: params.redirectUrl,
      customer_mobile: params.customerMobile,
      remark1: params.remark1,
    },
  );

  if (response.data?.payment_url) {
    response.data.payment_url = sanitizePaymentUrl(response.data.payment_url);
  }

  return response;
}

export async function getMxpayOrderStatus(
  orderId: string,
): Promise<MxpayOrderStatusResponse> {
  return callMxpayEndpoint<MxpayOrderStatusResponse>(
    "/api/public/v1/order/status",
    { order_id: orderId },
  );
}
