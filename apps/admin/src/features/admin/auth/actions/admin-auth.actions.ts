import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type { AdminSession } from "@repo/auth/types";
import { adminApiRequest, toAdminActionOutcome } from "@/lib/api-client";
import type { AdminLoginInput } from "../schemas/admin-login.schema";

export function adminLoginAction(
  input: AdminLoginInput,
): Promise<SafeActionOutcome<AdminSession>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminSession>("/api/v1/admin/auth/login", {
      method: "POST",
      body: input,
      auth: false,
    }),
  );
}

export function adminLogoutAction(): Promise<
  SafeActionOutcome<{ readonly loggedOut: true }>
> {
  return toAdminActionOutcome(() =>
    adminApiRequest<{ readonly loggedOut: true }>("/api/v1/admin/auth/logout", {
      method: "POST",
      body: {},
      auth: false,
    }),
  );
}
