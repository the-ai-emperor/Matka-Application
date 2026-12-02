import "server-only";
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
