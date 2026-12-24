import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { z } from "zod";
import {
  AppError,
  looksTechnicalMessage,
  sanitizeError,
  USER_FIX_DEFAULT_MESSAGE,
} from "@repo/core/errors";
import type { ApiResult } from "@repo/core/http";
import { logger } from "@repo/core/logger";
import type { AppEnv } from "./types";

export const DEFAULT_PUBLIC_CACHE_CONTROL =
  "public, max-age=15, stale-while-revalidate=30";

export function ok<T>(
  c: Context<AppEnv>,
  data: T,
  options?: {
    status?: ContentfulStatusCode;
    cacheControl?: string;
  },
) {
  c.header("Cache-Control", options?.cacheControl ?? "private, no-store");
  const body: ApiResult<T> = {
    ok: true,
    data,
    requestId: c.get("requestId"),
  };
  return c.json(body, options?.status ?? 200);
}

export function handleApiError(error: unknown, c: Context<AppEnv>) {
  const requestId = c.get("requestId");
  c.header("Cache-Control", "private, no-store");

  if (error instanceof z.ZodError) {
    const rawIssue = error.issues[0]?.message ?? "";
    const message =
      rawIssue && !looksTechnicalMessage(rawIssue)
        ? rawIssue
        : USER_FIX_DEFAULT_MESSAGE;
    const body: ApiResult<never> = {
      ok: false,
      error: {
        code: "VALIDATION",
        message,
      },
      requestId,
    };
    return c.json(body, 422);
  }

  const sanitized = sanitizeError(error);

  if (sanitized.isServerIssue || !(error instanceof AppError)) {
    logger.error("api.server_error", {
      requestId,
      code: sanitized.code,
      rawMessage: error instanceof Error ? error.message : String(error),
    });
  } else {
    logger.warn("api.user_error", {
      requestId,
      code: sanitized.code,
      status: sanitized.status,
      message: sanitized.message,
    });
  }

  const body: ApiResult<never> = {
    ok: false,
    error: {
      code: sanitized.code,
      message: sanitized.message,
    },
    requestId,
  };
  return c.json(body, sanitized.status as ContentfulStatusCode);
}

export function handleNotFound(c: Context<AppEnv>) {
  c.header("Cache-Control", "private, no-store");
  const body: ApiResult<never> = {
    ok: false,
    error: {
      code: "NOT_FOUND",
      message: "The requested endpoint could not be found.",
    },
    requestId: c.get("requestId"),
  };
  return c.json(body, 404);
}

