import fs from "node:fs";
import path from "node:path";
import { Client } from "pg";
import { z } from "zod";

const dbEnvSchema = z.object({
  DB_URL: z.string().trim().min(1, "DB_URL environment variable is required"),
});

export function loadRootEnv(): void {
  const repoRoot = path.resolve(import.meta.dirname, "../../..");
  const nodeEnv = process.env.NODE_ENV ?? "development";

  for (const file of [
    `.env.${nodeEnv}.local`,
    ".env.local",
    `.env.${nodeEnv}`,
    ".env",
  ]) {
    const envPath = path.join(repoRoot, file);
    if (fs.existsSync(envPath)) {
      process.loadEnvFile(envPath);
    }
  }
}

export interface ScriptDbConnection {
  readonly client: Client;
  close: () => Promise<void>;
}

export async function openDbConnection(): Promise<ScriptDbConnection> {
  loadRootEnv();

  const { DB_URL } = dbEnvSchema.parse({
    DB_URL: process.env.DB_URL,
  });

  const client = new Client({ connectionString: DB_URL });
  await client.connect();
  await client.query("SET statement_timeout = '60s'");

  return {
    client,
    close: async () => {
      await client.end();
    },
  };
}
