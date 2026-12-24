import fs from "node:fs";
import path from "node:path";

/**
 * Loads root `.env*` files for Node local development (or when `DB_URL` is unset).
 * Kept isolated in the Node entrypoint layer so `src/app.ts` stays runtime-agnostic.
 */
export function loadLocalEnv(): void {
  if (process.env.NODE_ENV === "production" && process.env.DB_URL?.trim()) {
    return;
  }

  const nodeEnv = process.env.NODE_ENV ?? "development";
  const envFiles = [
    `.env.${nodeEnv}.local`,
    ".env.local",
    `.env.${nodeEnv}`,
    ".env",
  ];
  const candidateRoots = [
    process.cwd(),
    path.resolve(process.cwd(), ".."),
    path.resolve(process.cwd(), "../.."),
  ];

  for (const dir of candidateRoots) {
    for (const file of envFiles) {
      const envPath = path.join(dir, file);
      if (fs.existsSync(envPath)) {
        try {
          process.loadEnvFile(envPath);
        } catch {
          // Ignore malformed or unreadable env files
        }
      }
    }
  }
}

