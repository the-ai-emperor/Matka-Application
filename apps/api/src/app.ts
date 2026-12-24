import { Hono } from "hono";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";
import { handleApiError, handleNotFound } from "./lib/http";
import type { AppEnv } from "./lib/types";
import { healthRoutes } from "./routes/health";
import { publicV1Routes } from "./routes/v1/public";

function parseAllowedOrigins(): string[] {
  const raw = process.env.API_CORS_ORIGINS?.trim();
  if (!raw) return [];
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function createApp(): Hono<AppEnv> {
  const app = new Hono<AppEnv>();
  const allowedOrigins = parseAllowedOrigins();

  app.use("*", async (c, next) => {
    c.set("requestId", crypto.randomUUID());
    await next();
  });

  app.use(
    "*",
    secureHeaders({
      xContentTypeOptions: "nosniff",
      xFrameOptions: "DENY",
      referrerPolicy: "strict-origin-when-cross-origin",
    }),
  );

  app.use(
    "/api/*",
    cors({
      origin:
        allowedOrigins.length > 0
          ? (origin) => (allowedOrigins.includes(origin) ? origin : "")
          : "*",
      allowMethods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
      allowHeaders: ["Content-Type", "Authorization"],
      maxAge: 86400,
    }),
  );

  app.route("/api", healthRoutes);
  app.route("/api/v1", publicV1Routes);

  app.notFound(handleNotFound);
  app.onError(handleApiError);

  return app;
}

export const app = createApp();

