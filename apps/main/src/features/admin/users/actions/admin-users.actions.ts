"use server";

import {
  adminCreateUserSchema,
  adminListUsersSchema,
} from "@repo/auth/schemas";
import * as authService from "@repo/auth/server";
import { adminAction } from "@/lib/safe-action.server";

export const listUsersAction = adminAction
  .metadata({ name: "admin.users.list" })
  .inputSchema(adminListUsersSchema)
  .action(async ({ ctx, parsedInput }) => {
    return authService.listUsersForAdmin(ctx.user, parsedInput);
  });

export const createUserAction = adminAction
  .metadata({ name: "admin.users.create" })
  .inputSchema(adminCreateUserSchema)
  .action(async ({ ctx, parsedInput }) => {
    return authService.createUserByAdmin(ctx.user, parsedInput);
  });

