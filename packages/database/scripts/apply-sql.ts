import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Client } from "pg";
import { openDbConnection } from "./connection";

interface SqlEntry {
  readonly relativePath: string;
  readonly absolutePath: string;
  readonly disableFunctionBodiesCheck: boolean;
}

const packageRoot = path.resolve(import.meta.dirname, "..");
const srcRoot = path.join(packageRoot, "src");

function listFilesRecursive(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }

  return results.sort();
}

function collectOrderedSqlEntries(preOnly: boolean): SqlEntry[] {
  const toEntry = (
    absolutePath: string,
    disableFunctionBodiesCheck = false,
  ): SqlEntry => ({
    relativePath: path
      .relative(packageRoot, absolutePath)
      .replaceAll("\\", "/"),
    absolutePath,
    disableFunctionBodiesCheck,
  });

  const globalPrePath = path.join(srcRoot, "global/global.pre.sql");
  if (preOnly) {
    return fs.existsSync(globalPrePath) ? [toEntry(globalPrePath)] : [];
  }

  const allSqlFiles = listFilesRecursive(srcRoot).filter((file) =>
    file.endsWith(".sql"),
  );
  const rel = (file: string) =>
    path.relative(srcRoot, file).replaceAll("\\", "/");

  const globalFunctions = allSqlFiles
    .filter((f) => /^global\/fn\/[^/]+\.sql$/.test(rel(f)))
    .map((f) => toEntry(f, true));

  const groupFunctions = allSqlFiles
    .filter((f) => /^schema\/[^/]+\/_fn\/[^/]+\.sql$/.test(rel(f)))
    .map((f) => toEntry(f, true));

  const triggers = allSqlFiles
    .filter((f) => /^schema\/[^/]+\/[^/]+\/[^/]+\.triggers\.sql$/.test(rel(f)))
    .map((f) => toEntry(f));

  const tableExtras = allSqlFiles
    .filter((f) => {
      const r = rel(f);
      return (
        /^schema\/[^/]+\/[^/]+\/[^/]+\.sql$/.test(r) &&
        !r.endsWith(".triggers.sql") &&
        !r.endsWith(".grants.sql")
      );
    })
    .map((f) => toEntry(f));

  const tableGrants = allSqlFiles
    .filter((f) => /^schema\/[^/]+\/[^/]+\/[^/]+\.grants\.sql$/.test(rel(f)))
    .map((f) => toEntry(f));

  const groupExtras = allSqlFiles
    .filter((f) => /^schema\/[^/]+\/[^/]+\.sql$/.test(rel(f)))
    .map((f) => toEntry(f));

  const globalPostPath = path.join(srcRoot, "global/global.sql");
  const globalPost = fs.existsSync(globalPostPath)
    ? [toEntry(globalPostPath)]
    : [];

  return [
    ...globalFunctions,
    ...groupFunctions,
    ...triggers,
    ...tableExtras,
    ...tableGrants,
    ...groupExtras,
    ...globalPost,
  ];
}

async function ensureTrackingTable(client: Client): Promise<void> {
  await client.query("CREATE SCHEMA IF NOT EXISTS drizzle");
  await client.query(`
    CREATE TABLE IF NOT EXISTS drizzle._applied_sql (
      file_path text PRIMARY KEY,
      sha256 text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);
}

async function main(): Promise<void> {
  const preOnly = process.argv.includes("--pre");
  const entries = collectOrderedSqlEntries(preOnly);
  const { client, close } = await openDbConnection();

  try {
    await ensureTrackingTable(client);

    const existing = await client.query<{ file_path: string; sha256: string }>(
      "SELECT file_path, sha256 FROM drizzle._applied_sql",
    );
    const appliedMap = new Map(
      existing.rows.map((row) => [row.file_path, row.sha256]),
    );

    let appliedCount = 0;
    let skippedCount = 0;

    for (const entry of entries) {
      const sqlContent = fs.readFileSync(entry.absolutePath, "utf8");
      const hash = crypto.createHash("sha256").update(sqlContent).digest("hex");

      if (appliedMap.get(entry.relativePath) === hash) {
        skippedCount += 1;
        continue;
      }

      await client.query("BEGIN");
      try {
        if (entry.disableFunctionBodiesCheck) {
          await client.query("SET LOCAL check_function_bodies = off");
        }
        await client.query(sqlContent);
        await client.query(
          `
            INSERT INTO drizzle._applied_sql (file_path, sha256, applied_at)
            VALUES ($1, $2, now())
            ON CONFLICT (file_path)
            DO UPDATE SET sha256 = EXCLUDED.sha256, applied_at = now()
          `,
          [entry.relativePath, hash],
        );
        await client.query("COMMIT");
        appliedCount += 1;
        console.log(`Applied ${entry.relativePath}`);
      } catch (err) {
        await client.query("ROLLBACK");
        console.error(`Failed applying ${entry.relativePath}`);
        throw err;
      }
    }

    if (!preOnly) {
      const activePaths = new Set(entries.map((entry) => entry.relativePath));
      for (const recordedPath of appliedMap.keys()) {
        if (
          recordedPath !== "src/global/global.pre.sql" &&
          !activePaths.has(recordedPath)
        ) {
          console.warn(
            `Orphan SQL record in drizzle._applied_sql (add a DROP migration if removed): ${recordedPath}`,
          );
        }
      }
    }

    console.log(
      `SQL apply complete: ${appliedCount} applied, ${skippedCount} unchanged.`,
    );
  } finally {
    await close();
  }
}

await main();
