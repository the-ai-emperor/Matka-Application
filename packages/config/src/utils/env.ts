import { z } from "zod";

export const publicEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  APP_ENV: z.string().trim().min(1).default("development"),
  SITE_URL: z.string().trim().default(""),
  DB_URL: z.string().trim().default(""),
});

export const envs = publicEnvSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  APP_ENV: process.env.APP_ENV,
  SITE_URL: process.env.SITE_URL,
  DB_URL: process.env.DB_URL,
});

export type Envs = z.infer<typeof publicEnvSchema>;
