import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { AdminDashboardView } from "@/features/admin/dashboard/components/admin-dashboard-view";

export const metadata: Metadata = {
  title: `Dashboard Overview - ${siteConfig.name} Admin`,
  description: `Administrative overview for ${siteConfig.name}.`,
};

export default function AdminDashboardPage() {
  return <AdminDashboardView initialData={null} />;
}
