import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionFromToken } from "@repo/auth/server";
import type { AuthUser } from "@repo/auth/types";
import { AppError, Err } from "@repo/core/errors";
import type { ApiResult } from "@repo/core/http";
import { logger } from "@repo/core/logger";

export interface PublicRouteOptions {
  cacheControl?: string;
  corsOrigin?: string;
}

const DEFAULT_CACHE_CONTROL = "public, max-age=15, stale-while-revalidate=30";
const CORS_METHODS = "GET, POST, PATCH, PUT, DELETE, OPTIONS";
const CORS_HEADERS = "Content-Type, Authorization";

function buildHeaders(
  cacheControl: string,
  corsOrigin = "*",
): HeadersInit {
  return {
    "Access-Control-Allow-Origin": corsOrigin,
    "Access-Control-Allow-Methods": CORS_METHODS,
    "Access-Control-Allow-Headers": CORS_HEADERS,
    "Cache-Control": cacheControl,
  };
}

export function optionsResponse(options?: PublicRouteOptions): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": options?.corsOrigin ?? "*",
      "Access-Control-Allow-Methods": CORS_METHODS,
      "Access-Control-Allow-Headers": CORS_HEADERS,
      "Access-Control-Max-Age": "86400",
    },
  });
}

function handleRouteError<T>(
  error: unknown,
  requestId: string,
  corsOrigin?: string,
): NextResponse<ApiResult<T>> {
  const errorHeaders = buildHeaders("private, no-store", corsOrigin);

  if (error instanceof AppError) {
    logger.warn("api.app_error", {
      requestId,
      code: error.code,
      status: error.status,
      message: error.message,
    });
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: error.code,
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        },
        requestId,
      },
      { status: error.status, headers: errorHeaders },
    );
  }

  if (error instanceof z.ZodError) {
    const firstIssue = error.issues[0];
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION",
          message: firstIssue?.message || "Invalid request input",
        },
        requestId,
      },
      { status: 422, headers: errorHeaders },
    );
  }

  logger.error("api.unexpected_error", {
    requestId,
    error: error instanceof Error ? error.message : String(error),
  });

  return NextResponse.json(
    {
      ok: false,
      error: {
        code: "INTERNAL",
        message: "Something went wrong",
      },
      requestId,
    },
    { status: 500, headers: errorHeaders },
  );
}

async function parseJsonBody<TBody>(
  request: Request,
  schema: z.ZodType<TBody>,
): Promise<TBody> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw Err.badRequest("Content-Type must be application/json");
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw Err.badRequest("Malformed JSON body");
  }

  return schema.parse(raw);
}

export function extractBearerToken(request: Request): string | null {
  const authHeader = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  const token = match?.[1]?.trim();
  return token ? token : null;
}

export function publicRoute<T>(
  handler: (ctx: { request: Request; requestId: string }) => Promise<T>,
  options?: PublicRouteOptions,
) {
  return async function handleRequest(
    request: Request,
  ): Promise<NextResponse<ApiResult<T>>> {
    const requestId = crypto.randomUUID();
    const headers = buildHeaders(
      options?.cacheControl ?? DEFAULT_CACHE_CONTROL,
      options?.corsOrigin,
    );

    try {
      const data = await handler({ request, requestId });
      return NextResponse.json({ ok: true, data, requestId }, { status: 200, headers });
    } catch (error) {
      return handleRouteError<T>(error, requestId, options?.corsOrigin);
    }
  };
}

export function publicMutationRoute<TBody, TResult>(
  config: {
    body?: z.ZodType<TBody>;
    status?: number;
  },
  handler: (ctx: {
    request: Request;
    requestId: string;
    body: TBody;
  }) => Promise<TResult>,
  options?: PublicRouteOptions,
) {
  return async function handleRequest(
    request: Request,
  ): Promise<NextResponse<ApiResult<TResult>>> {
    const requestId = crypto.randomUUID();
    const headers = buildHeaders("private, no-store", options?.corsOrigin);

    try {
      const parsedBody = config.body
        ? await parseJsonBody(request, config.body)
        : (undefined as TBody);
      const data = await handler({ request, requestId, body: parsedBody });
      return NextResponse.json(
        { ok: true, data, requestId },
        { status: config.status ?? 200, headers },
      );
    } catch (error) {
      return handleRouteError<TResult>(error, requestId, options?.corsOrigin);
    }
  };
}

export function authedRoute<TBody, TResult>(
  config: {
    body?: z.ZodType<TBody>;
    status?: number;
  },
  handler: (ctx: {
    request: Request;
    requestId: string;
    user: AuthUser;
    token: string;
    body: TBody;
  }) => Promise<TResult>,
  options?: PublicRouteOptions,
) {
  return async function handleRequest(
    request: Request,
  ): Promise<NextResponse<ApiResult<TResult>>> {
    const requestId = crypto.randomUUID();
    const headers = buildHeaders("private, no-store", options?.corsOrigin);

    try {
      const token = extractBearerToken(request);
      if (!token) {
        throw Err.unauthorized("Authentication required");
      }

      const session = await getSessionFromToken(token);
      if (!session) {
        throw Err.unauthorized("Invalid or expired session");
      }

      const parsedBody = config.body
        ? await parseJsonBody(request, config.body)
        : (undefined as TBody);

      const data = await handler({
        request,
        requestId,
        user: session.user,
        token: session.token,
        body: parsedBody,
      });

      return NextResponse.json(
        { ok: true, data, requestId },
        { status: config.status ?? 200, headers },
      );
    } catch (error) {
      return handleRouteError<TResult>(error, requestId, options?.corsOrigin);
    }
  };
}
