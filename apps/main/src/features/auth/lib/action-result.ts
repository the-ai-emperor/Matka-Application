import type { AuthActionResult } from "@repo/auth/types";

interface SafeActionOutcome<TData> {
  data?: TData;
  serverError?: { code?: string; message?: string };
  validationErrors?: Record<string, unknown>;
}

export function toAuthActionResult<TData>(
  result: SafeActionOutcome<TData> | undefined,
): AuthActionResult<TData> {
  if (!result) {
    return { ok: false, error: "Request failed. Please try again." };
  }

  if (result.serverError?.message) {
    return { ok: false, error: result.serverError.message };
  }

  if (result.validationErrors) {
    return { ok: false, error: "Please check your input and try again." };
  }

  if (result.data !== undefined) {
    return { ok: true, data: result.data };
  }

  return { ok: false, error: "Request failed. Please try again." };
}
