import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import { adminApiRequest, toAdminActionOutcome } from "@/lib/api-client";
import type { AdminDashboardData } from "../types";

export function getAdminDashboardDataAction(input: {
  dateFrom?: string;
  dateTo?: string;
}): Promise<SafeActionOutcome<AdminDashboardData>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminDashboardData>("/api/v1/admin/dashboard", {
      method: "POST",
      body: input,
    }),
  );
}
