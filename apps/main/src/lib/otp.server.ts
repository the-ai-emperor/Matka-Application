import "server-only";
import { z } from "zod";
import { registerOtpDispatcher } from "@repo/auth/server";
import { Err } from "@repo/core/errors";
import { logger } from "@repo/core/logger";

const BLACKSMS_ENDPOINT = "https://blacksms.in/sms";

const otpEnvSchema = z.object({
  BLACKSMS_API_KEY: z.string().trim().min(1),
  BLACKSMS_SENDER_ID: z.string().trim().min(1),
  BLACKSMS_ROUTE: z.string().trim().min(1),
});

async function sendBlackSmsOtp(
  phone: string,
  purpose: string,
  code: string,
): Promise<void> {
  const parsedEnv = otpEnvSchema.safeParse({
    BLACKSMS_API_KEY: process.env.BLACKSMS_API_KEY,
    BLACKSMS_SENDER_ID: process.env.BLACKSMS_SENDER_ID,
    BLACKSMS_ROUTE: process.env.BLACKSMS_ROUTE,
  });

  if (!parsedEnv.success) {
    logger.error("auth.otp_env_missing", { purpose });
    throw Err.internal();
  }

  const { BLACKSMS_API_KEY, BLACKSMS_SENDER_ID, BLACKSMS_ROUTE } =
    parsedEnv.data;

  let response: Response;
  try {
    response = await fetch(BLACKSMS_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: BLACKSMS_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sender_id: BLACKSMS_SENDER_ID,
        route: BLACKSMS_ROUTE,
        variables_values: code,
        numbers: phone,
      }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    logger.error("auth.otp_network_error", {
      purpose,
      error: error instanceof Error ? error.message : String(error),
    });
    throw Err.internal();
  }

  if (!response.ok) {
    const resData = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;
    logger.error("auth.otp_provider_failed", {
      purpose,
      status: response.status,
      providerMessage: resData?.message,
    });
    throw Err.internal();
  }
}

registerOtpDispatcher(sendBlackSmsOtp);

