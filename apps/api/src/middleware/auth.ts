import { createMiddleware } from "hono/factory";
import { getSessionFromToken } from "@repo/auth/server";
import { Err } from "@repo/core/errors";
import { verifyAdminToken } from "../lib/admin-auth";
import { extractBearerToken } from "../lib/http";
import type { AppEnv } from "../lib/types";

export const requireUser = createMiddleware<AppEnv>(async (c, next) => {
  const token = extractBearerToken(c);
  if (!token) {
    throw Err.unauthorized("Please sign in to continue.");
  }

  const session = await getSessionFromToken(token);
  if (!session) {
    throw Err.unauthorized("Your session expired. Please sign in again.");
  }

  c.set("user", session.user);
  c.set("token", session.token);
  await next();
});

export const optionalUser = createMiddleware<AppEnv>(async (c, next) => {
  const token = extractBearerToken(c);
  if (token) {
    const session = await getSessionFromToken(token).catch(() => null);
    if (session) {
      c.set("user", session.user);
      c.set("token", session.token);
    }
  }
  await next();
});

export const requireAdmin = createMiddleware<AppEnv>(async (c, next) => {
  const token = extractBearerToken(c);
  if (!token) {
    throw Err.unauthorized("Admin authentication required.");
  }

  const session = await verifyAdminToken(token);
  if (!session) {
    throw Err.unauthorized("Your admin session expired. Please sign in again.");
  }

  c.set("admin", session.user);
  c.set("token", session.token);
  await next();
});

