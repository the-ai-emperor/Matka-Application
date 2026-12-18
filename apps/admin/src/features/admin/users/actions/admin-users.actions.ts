"use server";

import { revalidatePath } from "next/cache";
import {
  adminCreateUserSchema,
  adminListUsersSchema,
  adminUpdateUserPinSchema,
  adminUpdateUserProfileSchema,
  adminUpdateUserStatusSchema,
  adminUpdateUserTypeSchema,
  adminUpdateWalletStatusSchema,
  adminUpdateWalletWithdrawalSchema,
  adminUserIdSchema,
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

export const getUserDetailsAction = adminAction
  .metadata({ name: "admin.users.get" })
  .inputSchema(adminUserIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return authService.getUserByIdForAdmin(ctx.user, parsedInput.id);
  });

export const updateUserProfileAction = adminAction
  .metadata({ name: "admin.users.updateProfile" })
  .inputSchema(adminUpdateUserProfileSchema)
  .action(async ({ ctx, parsedInput }) => {
    return authService.updateUserProfileByAdmin(ctx.user, parsedInput);
  });

export const updateUserPinAction = adminAction
  .metadata({ name: "admin.users.updatePin" })
  .inputSchema(adminUpdateUserPinSchema)
  .action(async ({ ctx, parsedInput }) => {
    return authService.updateUserPinByAdmin(ctx.user, parsedInput);
  });

export const updateUserStatusAction = adminAction
  .metadata({ name: "admin.users.updateStatus" })
  .inputSchema(adminUpdateUserStatusSchema)
  .action(async ({ ctx, parsedInput }) => {
    return authService.updateUserStatusByAdmin(ctx.user, parsedInput);
  });

export const updateUserTypeAction = adminAction
  .metadata({ name: "admin.users.updateType" })
  .inputSchema(adminUpdateUserTypeSchema)
  .action(async ({ ctx, parsedInput }) => {
    const updated = await authService.updateUserTypeByAdmin(
      ctx.user,
      parsedInput,
    );
    revalidatePath("/users");
    revalidatePath(`/user/${parsedInput.id}`);
    revalidatePath("/");
    return updated;
  });

export const updateUserWalletStatusAction = adminAction
  .metadata({ name: "admin.users.updateWalletStatus" })
  .inputSchema(adminUpdateWalletStatusSchema)
  .action(async ({ ctx, parsedInput }) => {
    return authService.updateUserWalletStatusByAdmin(ctx.user, parsedInput);
  });

export const updateUserWithdrawalAction = adminAction
  .metadata({ name: "admin.users.updateWalletWithdrawal" })
  .inputSchema(adminUpdateWalletWithdrawalSchema)
  .action(async ({ ctx, parsedInput }) => {
    return authService.updateUserWithdrawalByAdmin(ctx.user, parsedInput);
  });

export const deleteUserAction = adminAction
  .metadata({ name: "admin.users.delete" })
  .inputSchema(adminUserIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return authService.deleteUserByAdmin(ctx.user, parsedInput.id);
  });
