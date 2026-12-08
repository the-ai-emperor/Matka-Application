"use server";

import { z } from "zod";
import {
  clearAdminAuthCookie,
  loginAdminWithEnv,
  setAdminAuthCookie,
} from "@/lib/auth.server";
import { actionClient } from "@/lib/safe-action.server";
import { adminLoginSchema } from "../schemas/admin-login.schema";

export const adminLoginAction = actionClient
  .metadata({ name: "admin.auth.login" })
  .inputSchema(adminLoginSchema)
  .action(async ({ parsedInput }) => {
    const session = await loginAdminWithEnv(
      parsedInput.username,
      parsedInput.password,
    );
    await setAdminAuthCookie(session.token);
    return { authenticated: true as const, username: session.user.username };
  });

export const adminLogoutAction = actionClient
  .metadata({ name: "admin.auth.logout" })
  .inputSchema(z.void())
  .action(async () => {
    await clearAdminAuthCookie();
    return { loggedOut: true as const };
  });

