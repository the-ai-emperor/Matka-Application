export type ErrorCode =
  | "BAD_REQUEST"
  | "VALIDATION"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL";

export const ERROR_STATUS: Record<ErrorCode, number> = {
  BAD_REQUEST: 400,
  VALIDATION: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RATE_LIMITED: 429,
  INTERNAL: 500,
};

export const SERVER_ISSUE_MESSAGE =
  "A temporary server issue occurred. It will be fixed shortly — please try again after some time.";

export const USER_FIX_DEFAULT_MESSAGE =
  "Please check the entered details and try again.";

const TECHNICAL_LEAK_PATTERN =
  /\b(sql|postgres|drizzle|econnrefused|etimedout|enotfound|econnreset|fetch failed|unexpected token|malformed json|content-type|typeerror|syntaxerror|referenceerror|blacksms|jwt_secret|db_url|env|stack|column |relation |constraint |syntax error|invalid input syntax)\b/i;

export function looksTechnicalMessage(message: string): boolean {
  const trimmed = message.trim();
  if (!trimmed) return true;
  if (TECHNICAL_LEAK_PATTERN.test(trimmed)) return true;
  if (trimmed.includes("\n") || trimmed.length > 220) return true;
  return false;
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: Record<string, unknown>;

  constructor(
    code: ErrorCode,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = ERROR_STATUS[code];
    this.details = details;
  }
}

export const Err = {
  badRequest: (
    message = "Please check your request details and try again.",
    details?: Record<string, unknown>,
  ) => new AppError("BAD_REQUEST", message, details),
  validation: (
    message = USER_FIX_DEFAULT_MESSAGE,
    details?: Record<string, unknown>,
  ) => new AppError("VALIDATION", message, details),
  unauthorized: (message = "Please sign in and try again.") =>
    new AppError("UNAUTHORIZED", message),
  forbidden: (message = "You do not have permission to perform this action.") =>
    new AppError("FORBIDDEN", message),
  notFound: (resource = "Item") =>
    new AppError(
      "NOT_FOUND",
      `${resource} could not be found. Please check and try again.`,
    ),
  conflict: (
    message = "This record already exists. Please use a different value.",
  ) => new AppError("CONFLICT", message),
  rateLimited: (
    message = "Too many attempts. Please wait a moment and try again.",
  ) => new AppError("RATE_LIMITED", message),
  internal: (message = SERVER_ISSUE_MESSAGE) =>
    new AppError("INTERNAL", message),
};

export interface SanitizedError {
  code: ErrorCode;
  status: number;
  message: string;
  isServerIssue: boolean;
}

const DEFAULT_USER_MESSAGES: Record<Exclude<ErrorCode, "INTERNAL">, string> = {
  BAD_REQUEST: "Please check your request details and try again.",
  VALIDATION: USER_FIX_DEFAULT_MESSAGE,
  UNAUTHORIZED: "Please sign in with valid credentials and try again.",
  FORBIDDEN: "You do not have permission to perform this action.",
  NOT_FOUND:
    "The requested item could not be found. Please check and try again.",
  CONFLICT: "This entry already exists. Please try a different value.",
  RATE_LIMITED: "Too many attempts. Please wait a moment and try again.",
};

function sanitizeUserMessage(
  code: Exclude<ErrorCode, "INTERNAL">,
  raw: string,
): string {
  const cleaned = raw.trim();
  if (!cleaned || looksTechnicalMessage(cleaned)) {
    return DEFAULT_USER_MESSAGES[code];
  }
  return cleaned;
}

function getPostgresErrorCode(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;
  const direct = (error as { code?: unknown }).code;
  if (typeof direct === "string") return direct;
  const cause = (error as { cause?: unknown }).cause;
  if (cause && typeof cause === "object") {
    const causeCode = (cause as { code?: unknown }).code;
    if (typeof causeCode === "string") return causeCode;
  }
  return null;
}

export function sanitizeError(error: unknown): SanitizedError {
  if (error instanceof AppError) {
    if (error.code === "INTERNAL") {
      return {
        code: "INTERNAL",
        status: ERROR_STATUS.INTERNAL,
        message: SERVER_ISSUE_MESSAGE,
        isServerIssue: true,
      };
    }

    return {
      code: error.code,
      status: error.status,
      message: sanitizeUserMessage(error.code, error.message),
      isServerIssue: false,
    };
  }

  const pgCode = getPostgresErrorCode(error);
  if (pgCode === "23505") {
    return {
      code: "CONFLICT",
      status: ERROR_STATUS.CONFLICT,
      message: "This entry already exists. Please try a different value.",
      isServerIssue: false,
    };
  }
  if (pgCode === "23503") {
    return {
      code: "BAD_REQUEST",
      status: ERROR_STATUS.BAD_REQUEST,
      message:
        "The selected item could not be found. Please refresh and try again.",
      isServerIssue: false,
    };
  }
  if (pgCode === "22P02") {
    return {
      code: "VALIDATION",
      status: ERROR_STATUS.VALIDATION,
      message: USER_FIX_DEFAULT_MESSAGE,
      isServerIssue: false,
    };
  }

  return {
    code: "INTERNAL",
    status: ERROR_STATUS.INTERNAL,
    message: SERVER_ISSUE_MESSAGE,
    isServerIssue: true,
  };
}
