import {
  looksTechnicalMessage,
  SERVER_ISSUE_MESSAGE,
  type ErrorCode,
} from "./errors";

export interface ApiErrorBody {
  code: ErrorCode;
  message: string;
  details?: Record<string, unknown>;
}

export type ApiResult<T> =
  | {
      ok: true;
      data: T;
      requestId: string;
    }
  | {
      ok: false;
      error: ApiErrorBody;
      requestId: string;
    };

export function sanitizeClientErrorMessage(
  error: unknown,
  fallback = SERVER_ISSUE_MESSAGE,
): string {
  if (typeof error === "string") {
    const cleaned = error.trim();
    return cleaned && !looksTechnicalMessage(cleaned) ? cleaned : fallback;
  }

  if (error instanceof Error) {
    const msg = error.message.trim();
    if (
      !msg ||
      msg === "Failed to fetch" ||
      msg.startsWith("NetworkError") ||
      msg.startsWith("HTTP ") ||
      looksTechnicalMessage(msg)
    ) {
      return fallback;
    }
    return msg;
  }

  return fallback;
}

export async function parseApiResponse<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => null)) as
    | ApiResult<T>
    | null;

  if (!payload) {
    throw new Error(SERVER_ISSUE_MESSAGE);
  }

  if (!payload.ok) {
    if (response.status >= 500 || payload.error.code === "INTERNAL") {
      throw new Error(SERVER_ISSUE_MESSAGE);
    }
    throw new Error(sanitizeClientErrorMessage(payload.error.message));
  }

  return payload.data;
}
