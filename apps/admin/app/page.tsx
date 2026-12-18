import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getTodayIstDateString } from "@repo/transactions/utils";
import { AdminDashboardView } from "@/features/admin/dashboard/components/admin-dashboard-view";
import { fetchAdminDashboardData } from "@/features/admin/dashboard/lib/dashboard-data.server";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Dashboard Overview - ${siteConfig.name} Admin`,
  description: `Administrative overview for ${siteConfig.name}.`,
};

export default async function AdminDashboardPage() {
  const session = await getCurrentAuth();
  const today = getTodayIstDateString();

  const initialData =
    session?.user.userType === "admin"
      ? await fetchAdminDashboardData(session.user, {
          dateFrom: today,
          dateTo: today,
        })
      : null;

  return <AdminDashboardView initialData={initialData} />;
}
