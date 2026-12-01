import "server-only";
import { z } from "zod";

export const serverEnvSchema = z.object({
  DB_URL: z.string().trim().min(1, "DB_URL environment variable is required"),
});

export type ServerEnvs = z.infer<typeof serverEnvSchema>;

export function getServerEnvs(): ServerEnvs {
  return serverEnvSchema.parse({
    DB_URL: process.env.DB_URL,
  });
}
