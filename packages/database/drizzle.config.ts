import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "drizzle-kit";

const repoRoot = path.resolve(import.meta.dirname, "../..");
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

export default defineConfig({
  dialect: "postgresql",
  out: "./drizzle",
  schema: [
    "./src/enums/*.ts",
    "./src/schema/**/*.table.ts",
    "./src/schema/**/*.generated.ts",
    "./src/schema/**/views/*.view.ts",
    "./src/views/*.view.ts",
  ],
  dbCredentials: {
    url: process.env.DB_URL ?? "",
  },
  verbose: true,
});
