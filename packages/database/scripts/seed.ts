import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { relations } from "../src/relation";
import { openDbConnection } from "./connection";

export type SeedDatabase = NodePgDatabase<typeof relations>;
type SeedFn = (db: SeedDatabase) => Promise<void>;

const packageRoot = path.resolve(import.meta.dirname, "..");
const seedsRoot = path.join(packageRoot, "src/seeds");

function listSeedFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
    .map((entry) => path.join(dir, entry.name))
    .sort();
}

async function runSeedDir(db: SeedDatabase, dir: string): Promise<number> {
  const files = listSeedFiles(dir);
  let ran = 0;

  for (const file of files) {
    const mod = (await import(pathToFileURL(file).href)) as {
      seed?: SeedFn;
      default?: SeedFn;
    };
    const fn = mod.seed ?? mod.default;
    if (typeof fn !== "function") {
      throw new Error(
        `Seed file ${path.relative(packageRoot, file)} must export a seed(db) function`,
      );
    }
    await fn(db);
    ran += 1;
    console.log(`Seeded ${path.relative(packageRoot, file)}`);
  }

  return ran;
}

async function main(): Promise<void> {
  const includeFixtures =
    process.argv.includes("--fixtures") &&
    process.env.NODE_ENV !== "production";

  const { client, close } = await openDbConnection();

  try {
    const db = drizzle({ client, relations });
    const refCount = await runSeedDir(db, path.join(seedsRoot, "reference"));
    const fixtureCount = includeFixtures
      ? await runSeedDir(db, path.join(seedsRoot, "fixtures"))
      : 0;

    console.log(
      `Seed complete (${refCount} reference, ${fixtureCount} fixture modules).`,
    );
  } finally {
    await close();
  }
}

await main();
