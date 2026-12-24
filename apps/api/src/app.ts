import { Hono } from "hono";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";
import "./lib/otp";
import { handleApiError, handleNotFound } from "./lib/http";
import type { AppEnv } from "./lib/types";
import { healthRoutes } from "./routes/health";
import { adminV1Routes } from "./routes/v1/admin";
import { authV1Routes } from "./routes/v1/auth";
import { betsV1Routes } from "./routes/v1/bets";
import { appBootstrapV1Routes, bonusesV1Routes } from "./routes/v1/bonuses";
import { fundsV1Routes } from "./routes/v1/funds";
import { notificationsV1Routes } from "./routes/v1/notifications";
import { paymentsV1Routes } from "./routes/v1/payments";
import { profileV1Routes } from "./routes/v1/profile";
import { publicV1Routes } from "./routes/v1/public";
import { referralsV1Routes } from "./routes/v1/referrals";
import { webhookRoutes } from "./routes/webhooks";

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

  // Operational probes
  app.route("/api", healthRoutes);
  app.route("/api/webhooks", webhookRoutes);

  // Public & user v1 APIs
  app.route("/api/v1", publicV1Routes);
  app.route("/api/v1/app", appBootstrapV1Routes);
  app.route("/api/v1/auth", authV1Routes);
  app.route("/api/v1/profile", profileV1Routes);
  app.route("/api/v1/referrals", referralsV1Routes);
  app.route("/api/v1/bonuses", bonusesV1Routes);
  app.route("/api/v1/bets", betsV1Routes);
  app.route("/api/v1/funds", fundsV1Routes);
  app.route("/api/v1/notifications", notificationsV1Routes);
  app.route("/api/v1/payments", paymentsV1Routes);

  // Admin v1 APIs
  app.route("/api/v1/admin", adminV1Routes);

  app.notFound(handleNotFound);
  app.onError(handleApiError);

  return app;
}

export const app = createApp();
