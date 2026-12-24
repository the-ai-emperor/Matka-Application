import { sql } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "@repo/database/server";
import { ok } from "../lib/http";
import type { AppEnv } from "../lib/types";

export const healthRoutes = new Hono<AppEnv>();

healthRoutes.get("/health", (c) => {
  return ok(
    c,
    { status: "ok", timestamp: new Date().toISOString() },
    { cacheControl: "private, no-store" },
  );
});

healthRoutes.get("/ready", async (c) => {
  await db.execute(sql`SELECT 1`);
  return ok(
    c,
    { status: "ready", database: "ok", timestamp: new Date().toISOString() },
    { cacheControl: "private, no-store" },
  );
});

