"use server";

import { z } from "zod";
import { adminAction } from "@/lib/safe-action.server";
import { fetchAdminDashboardData } from "../lib/dashboard-data.server";

const dashboardFilterSchema = z.object({
  dateFrom: z.string().trim().optional(),
  dateTo: z.string().trim().optional(),
});

export const getAdminDashboardDataAction = adminAction
  .metadata({ name: "admin.dashboard.overview" })
  .inputSchema(dashboardFilterSchema)
  .action(async ({ ctx, parsedInput }) => {
    return fetchAdminDashboardData(ctx.user, parsedInput);
  });

