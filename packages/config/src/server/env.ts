import "server-only";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

export const serverEnvSchema = z.object({
  DB_URL: z.string().trim().min(1, "DB_URL environment variable is required"),
  JWT_SECRET: z
    .string()
    .trim()
    .min(32, "JWT_SECRET must be at least 32 characters"),
});

export type ServerEnvs = z.infer<typeof serverEnvSchema>;

export function getServerEnvs(): ServerEnvs {
  return serverEnvSchema.parse({
    DB_URL: process.env.DB_URL,
    JWT_SECRET: process.env.JWT_SECRET,
  });
}

export const adminEnvSchema = z.object({
  ADMIN_USERNAME: z
    .string()
    .min(1, "ADMIN_USERNAME environment variable is required"),
  ADMIN_PASSWORD: z
    .string()
    .min(1, "ADMIN_PASSWORD environment variable is required"),
  JWT_SECRET: z
    .string()
    .trim()
    .min(32, "JWT_SECRET must be at least 32 characters"),
});

export type AdminEnvs = z.infer<typeof adminEnvSchema>;

export function getAdminEnvs(): AdminEnvs {
  return adminEnvSchema.parse({
    ADMIN_USERNAME: process.env.ADMIN_USERNAME,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    JWT_SECRET: process.env.JWT_SECRET,
  });
}

export const mxpayEnvSchema = z.object({
  MXPAY_API_KEY: z
    .string()
    .trim()
    .min(1, "MXPAY_API_KEY or MXPAY_API is not configured in environment"),
  MXPAY_SECRET: z.string().trim().default(""),
  MXPAY_BASE_URL: z.string().trim().url().default("https://mxpay.vip"),
  MXPAY_FALLBACK_URL: z.string().trim().url().optional(),
});

export type MxpayEnvs = z.infer<typeof mxpayEnvSchema>;

function ensureLocalEnvLoaded(): void {
  if (process.env.NODE_ENV === "production") {
    return;
  }

  if (
    (process.env.MXPAY_API_KEY?.trim() || process.env.MXPAY_API?.trim()) &&
    process.env.MXPAY_BASE_URL?.trim()
  ) {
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
    path.resolve(/*turbopackIgnore: true*/ process.cwd(), ".."),
    path.resolve(/*turbopackIgnore: true*/ process.cwd(), "../.."),
  ];

  for (const dir of candidateRoots) {
    for (const file of envFiles) {
      const envPath = path.join(/*turbopackIgnore: true*/ dir, file);
      if (fs.existsSync(/*turbopackIgnore: true*/ envPath)) {
        try {
          process.loadEnvFile(envPath);
        } catch {
          // Ignore malformed/unreadable env file
        }
      }
    }
  }
}

export function getMxpayEnvs(): MxpayEnvs {
  ensureLocalEnvLoaded();

  const apiKey =
    process.env.MXPAY_API_KEY?.trim() ||
    process.env.MXPAY_API?.trim() ||
    process.env.MXPAY_SECRET?.trim() ||
    "";

  const rawSecret = process.env.MXPAY_SECRET?.trim() || "";
  const rawBase = process.env.MXPAY_BASE_URL?.trim();
  const rawFallback = process.env.MXPAY_FALLBACK_URL?.trim();

  return mxpayEnvSchema.parse({
    MXPAY_API_KEY: apiKey,
    MXPAY_SECRET: rawSecret,
    MXPAY_BASE_URL: rawBase || undefined,
    MXPAY_FALLBACK_URL: rawFallback || undefined,
  });
}
