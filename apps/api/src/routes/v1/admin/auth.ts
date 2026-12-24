import { Hono } from "hono";
import { z } from "zod";
import { loginAdminWithEnv, verifyAdminToken } from "../../../lib/admin-auth";
import { extractBearerToken, ok, parseJsonBody } from "../../../lib/http";
import type { AppEnv } from "../../../lib/types";

const adminLoginSchema = z
  .object({
    username: z.string().trim().min(1, "Username is required"),
    password: z.string().min(1, "Password is required"),
  })
  .strict();

export const adminAuthV1Routes = new Hono<AppEnv>();

adminAuthV1Routes.post("/login", async (c) => {
  const body = await parseJsonBody(c, adminLoginSchema);
  const session = await loginAdminWithEnv(body.username, body.password);
  return ok(c, session);
});

adminAuthV1Routes.get("/session", async (c) => {
  const token = extractBearerToken(c);
  if (!token) {
    return ok(c, { session: null });
  }
  const session = await verifyAdminToken(token);
  return ok(c, { session });
});

adminAuthV1Routes.post("/logout", (c) => {
  return ok(c, { loggedOut: true as const });
});

