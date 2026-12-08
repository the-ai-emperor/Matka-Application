import "server-only";
import crypto from "node:crypto";
import { createSafeActionClient } from "next-safe-action";
import { z } from "zod";
import { AppError, Err, sanitizeError } from "@repo/core/errors";
import { logger } from "@repo/core/logger";
import { getCurrentAuth } from "./auth.server";

export const actionClient = createSafeActionClient({
  defineMetadataSchema() {
    return z.object({
      name: z.string().min(1),
    });
  },
  handleServerError(error) {
    const sanitized = sanitizeError(error);
    const requestId = crypto.randomUUID();

    if (sanitized.isServerIssue || !(error instanceof AppError)) {
      logger.error("action.server_error", {
        requestId,
        code: sanitized.code,
        rawMessage: error instanceof Error ? error.message : String(error),
      });
    } else {
      logger.warn("action.user_error", {
        requestId,
        code: sanitized.code,
        message: sanitized.message,
      });
    }

    return {
      code: sanitized.code,
      message: sanitized.message,
    };
  },
}).use(async ({ next, metadata }) => {
  const started = performance.now();
  const result = await next();
  logger.info("action.completed", {
    name: metadata.name,
    ok: !result.serverError && !result.validationErrors,
    ms: Math.round(performance.now() - started),
  });
  return result;
});

export const adminAction = actionClient.use(async ({ next }) => {
  const session = await getCurrentAuth();
  if (!session || session.user.userType !== "admin") {
    throw Err.unauthorized("Please sign in as an administrator to continue.");
  }
  return next({ ctx: { user: session.user, token: session.token } });
});
