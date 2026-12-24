import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminMarketDetailPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Market Details - ${siteConfig.name} Admin`,
  description: "Inspect market schedules, P&L stats, and custom game rates.",
};

export default function AdminMarketDetailPage() {
  return (
    <React.Suspense>
      <ClientAdminMarketDetailPage />
    </React.Suspense>
  );
}

