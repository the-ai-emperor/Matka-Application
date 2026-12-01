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
});

const globalForDb = globalThis as typeof globalThis & {
  __royalKalyanDbPool?: Pool;
  __royalKalyanDb?: Database;
};

function createPool(): Pool {
  const { DB_URL } = dbEnvSchema.parse({
    DB_URL: process.env.DB_URL,
  });

  return new Pool({
    connectionString: DB_URL,
    max: 10,
  });
}

export function getDb(): Database {
  if (globalForDb.__royalKalyanDb) {
    return globalForDb.__royalKalyanDb;
  }

  const pool = globalForDb.__royalKalyanDbPool ?? createPool();
  const instance = drizzle({ client: pool, relations });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.__royalKalyanDbPool = pool;
    globalForDb.__royalKalyanDb = instance;
  }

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
