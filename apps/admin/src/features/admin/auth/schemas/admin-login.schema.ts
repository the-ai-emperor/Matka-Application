import { z } from "zod";

export const adminLoginSchema = z
  .object({
    username: z.string().min(2, "Username must be at least 2 characters"),
    password: z.string().min(2, "Password must be at least 2 characters"),
  })
  .strict();

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
