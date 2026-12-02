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
  badRequest: (message: string, details?: Record<string, unknown>) =>
    new AppError("BAD_REQUEST", message, details),
  validation: (message: string, details?: Record<string, unknown>) =>
    new AppError("VALIDATION", message, details),
  unauthorized: (message = "Authentication required") =>
    new AppError("UNAUTHORIZED", message),
  forbidden: (message = "Access denied") => new AppError("FORBIDDEN", message),
  notFound: (resource = "Resource") =>
    new AppError("NOT_FOUND", `${resource} not found`),
  conflict: (message: string) => new AppError("CONFLICT", message),
  rateLimited: (message = "Too many requests") =>
    new AppError("RATE_LIMITED", message),
  internal: (message = "Something went wrong") =>
    new AppError("INTERNAL", message),
};
