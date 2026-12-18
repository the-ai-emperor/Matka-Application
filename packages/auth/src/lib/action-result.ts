import { SERVER_ISSUE_MESSAGE } from "@repo/core/errors";
import { sanitizeClientErrorMessage } from "@repo/core/http";
import type { AuthActionResult } from "../types";

export interface SafeActionOutcome<TData> {
  data?: TData;
  serverError?: { code?: string; message?: string };
  validationErrors?: Record<string, unknown>;
}

export function toAuthActionResult<TData>(
  result: SafeActionOutcome<TData> | undefined,
): AuthActionResult<TData> {
  if (!result) {
    return { ok: false, error: SERVER_ISSUE_MESSAGE };
  }

  if (result.serverError) {
    if (result.serverError.code === "INTERNAL") {
      return { ok: false, error: SERVER_ISSUE_MESSAGE };
    }
    return {
      ok: false,
      error: sanitizeClientErrorMessage(
        result.serverError.message,
        SERVER_ISSUE_MESSAGE,
      ),
    };
  }

  if (result.validationErrors) {
    return {
      ok: false,
      error: "Please check your entered details and try again.",
    };
  }

  if (result.data !== undefined) {
    return { ok: true, data: result.data };
  }

  return { ok: false, error: SERVER_ISSUE_MESSAGE };
}
