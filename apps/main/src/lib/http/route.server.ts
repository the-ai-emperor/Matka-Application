import { NextResponse } from "next/server";
import { AppError } from "@repo/core/errors";
import type { ApiResult } from "@repo/core/http";
import { logger } from "@repo/core/logger";

export interface PublicRouteOptions {
  cacheControl?: string;
  corsOrigin?: string;
}

const DEFAULT_CACHE_CONTROL = "public, max-age=15, stale-while-revalidate=30";

function buildPublicHeaders(options?: PublicRouteOptions): HeadersInit {
  return {
    "Access-Control-Allow-Origin": options?.corsOrigin ?? "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": options?.cacheControl ?? DEFAULT_CACHE_CONTROL,
  };
}

export function optionsResponse(options?: PublicRouteOptions): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": options?.corsOrigin ?? "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    },
  });
}

export function publicRoute<T>(
  handler: (ctx: { request: Request; requestId: string }) => Promise<T>,
  options?: PublicRouteOptions,
) {
  return async function handleRequest(
    request: Request,
  ): Promise<NextResponse<ApiResult<T>>> {
    const requestId = crypto.randomUUID();
    const headers = buildPublicHeaders(options);

    try {
      const data = await handler({ request, requestId });
      return NextResponse.json(
        { ok: true, data, requestId },
        { status: 200, headers },
      );
    } catch (error) {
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
          {
            status: error.status,
            headers: { ...headers, "Cache-Control": "no-store" },
          },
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
        { status: 500, headers: { ...headers, "Cache-Control": "no-store" } },
      );
    }
  };
}
