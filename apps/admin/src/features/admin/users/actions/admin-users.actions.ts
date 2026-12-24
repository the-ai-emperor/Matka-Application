import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type {
  AdminCreateUserInput,
  AdminListUsersInput,
  AdminUpdateUserPinInput,
  AdminUpdateUserProfileInput,
  AdminUpdateUserStatusInput,
  AdminUpdateUserTypeInput,
  AdminUpdateWalletStatusInput,
  AdminUpdateWalletWithdrawalInput,
} from "@repo/auth/schemas";
import type {
  AdminAuthUser,
  AdminUsersListResult,
  AuthUser,
} from "@repo/auth/types";
import { adminApiRequest, toAdminActionOutcome } from "@/lib/api-client";

export function listUsersAction(
  input: AdminListUsersInput,
): Promise<SafeActionOutcome<AdminUsersListResult>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminUsersListResult>("/api/v1/admin/users/list", {
      method: "POST",
      body: input,
    }),
  );
}

export function createUserAction(
  input: AdminCreateUserInput,
): Promise<SafeActionOutcome<AuthUser>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AuthUser>("/api/v1/admin/users/create", {
      method: "POST",
      body: input,
    }),
  );
}

export function getUserDetailsAction(input: {
  id: string;
}): Promise<SafeActionOutcome<AdminAuthUser>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminAuthUser>("/api/v1/admin/users/get", {
      method: "POST",
      body: input,
    }),
  );
}

export function updateUserProfileAction(
  input: AdminUpdateUserProfileInput,
): Promise<SafeActionOutcome<AdminAuthUser>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminAuthUser>("/api/v1/admin/users/update-profile", {
      method: "POST",
      body: input,
    }),
  );
}

export function updateUserPinAction(
  input: AdminUpdateUserPinInput,
): Promise<SafeActionOutcome<AdminAuthUser>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminAuthUser>("/api/v1/admin/users/update-pin", {
      method: "POST",
      body: input,
    }),
  );
}

export function updateUserStatusAction(
  input: AdminUpdateUserStatusInput,
): Promise<SafeActionOutcome<AdminAuthUser>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminAuthUser>("/api/v1/admin/users/update-status", {
      method: "POST",
      body: input,
    }),
  );
}

export function updateUserTypeAction(
  input: AdminUpdateUserTypeInput,
): Promise<SafeActionOutcome<AdminAuthUser>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminAuthUser>("/api/v1/admin/users/update-type", {
      method: "POST",
      body: input,
    }),
  );
}

export function updateUserWalletStatusAction(
  input: AdminUpdateWalletStatusInput,
): Promise<SafeActionOutcome<AdminAuthUser>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminAuthUser>("/api/v1/admin/users/update-wallet-status", {
      method: "POST",
      body: input,
    }),
  );
}

export function updateUserWithdrawalAction(
  input: AdminUpdateWalletWithdrawalInput,
): Promise<SafeActionOutcome<AdminAuthUser>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminAuthUser>("/api/v1/admin/users/update-withdrawal", {
      method: "POST",
      body: input,
    }),
  );
}

export function deleteUserAction(input: {
  id: string;
}): Promise<SafeActionOutcome<{ readonly deleted: true }>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<{ readonly deleted: true }>("/api/v1/admin/users/delete", {
      method: "POST",
      body: input,
    }),
  );
}
