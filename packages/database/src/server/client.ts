import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { z } from "zod";
import { relations } from "../relation";

export type Database = NodePgDatabase<typeof relations>;
export type DbTransaction = Parameters<
  Parameters<Database["transaction"]>[0]
>[0];

const dbEnvSchema = z.object({
  DB_URL: z.string().trim().min(1, "DB_URL environment variable is required"),
  DB_POOL_MAX: z.coerce.number().int().min(1).max(100).optional(),
});

const globalForDb = globalThis as typeof globalThis & {
  __royalKalyanDbPool?: Pool;
  __royalKalyanDb?: Database;
  __royalKalyanDbUrl?: string;
};

function readDbConfig(): { DB_URL: string; max: number } {
  const parsed = dbEnvSchema.parse({
    DB_URL: process.env.DB_URL,
    DB_POOL_MAX: process.env.DB_POOL_MAX?.trim() || undefined,
  });

  return {
    DB_URL: parsed.DB_URL,
    max: parsed.DB_POOL_MAX ?? 10,
  };
}

function isCloudflareWorkers(): boolean {
  return (
    typeof navigator !== "undefined" &&
    navigator.userAgent === "Cloudflare-Workers"
  );
}

function createPool(connectionString: string, max: number): Pool {
  return new Pool({
    connectionString,
    max,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    allowExitOnIdle: true,
  });
}

export function getDb(): Database {
  const { DB_URL, max } = readDbConfig();

  // Cloudflare Workers forbids reusing TCP sockets across requests.
  // maxUses: 1 retires each connection immediately after release so queries
  // and transactions stay isolated to a single request lifecycle.
  if (isCloudflareWorkers()) {
    const pool = new Pool({
      connectionString: DB_URL,
      max: Math.min(max, 5),
      maxUses: 1,
      idleTimeoutMillis: 1_000,
      connectionTimeoutMillis: 10_000,
      allowExitOnIdle: true,
    });
    return drizzle({ client: pool, relations });
  }

  if (globalForDb.__royalKalyanDb && globalForDb.__royalKalyanDbUrl === DB_URL) {
    return globalForDb.__royalKalyanDb;
  }

  // Close the previous pool if DB_URL changed (e.g. rotated binding/env).
  if (globalForDb.__royalKalyanDbPool && globalForDb.__royalKalyanDbUrl !== DB_URL) {
    void globalForDb.__royalKalyanDbPool.end().catch(() => {});
    globalForDb.__royalKalyanDbPool = undefined;
    globalForDb.__royalKalyanDb = undefined;
  }

  const pool = globalForDb.__royalKalyanDbPool ?? createPool(DB_URL, max);
  const instance = drizzle({ client: pool, relations });

  globalForDb.__royalKalyanDbPool = pool;
  globalForDb.__royalKalyanDb = instance;
  globalForDb.__royalKalyanDbUrl = DB_URL;

  return instance;
}

export const db: Database = new Proxy({} as Database, {
  get(_target, prop, receiver) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, receiver);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export function withTransaction<T>(
  callback: (tx: DbTransaction) => Promise<T>,
): Promise<T> {
  return getDb().transaction(callback);
}
