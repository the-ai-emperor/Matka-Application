import { z } from "zod";

export const publicEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  APP_ENV: z.string().trim().min(1).default("development"),
  SITE_URL: z.string().trim().default(""),
  NEXT_PUBLIC_API_URL: z.string().trim().default("http://localhost:3004"),
  NEXT_PUBLIC_MAIN_SITE_URL: z.string().trim().default("http://localhost:3000"),
  NEXT_PUBLIC_LANDING_SITE_URL: z
    .string()
    .trim()
    .default("http://localhost:3002"),
  NEXT_PUBLIC_APK_URL: z.string().trim().default(""),
});

export const envs = publicEnvSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  APP_ENV: process.env.APP_ENV,
  SITE_URL: process.env.SITE_URL,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || undefined,
  NEXT_PUBLIC_MAIN_SITE_URL: process.env.NEXT_PUBLIC_MAIN_SITE_URL || undefined,
  NEXT_PUBLIC_LANDING_SITE_URL:
    process.env.NEXT_PUBLIC_LANDING_SITE_URL || undefined,
  NEXT_PUBLIC_APK_URL: process.env.NEXT_PUBLIC_APK_URL || undefined,
});

export type Envs = z.infer<typeof publicEnvSchema>;
