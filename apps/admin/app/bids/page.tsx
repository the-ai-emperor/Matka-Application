import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminBidsPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Bids - ${siteConfig.name} Admin`,
  description: "Monitor and manage market bids, turnover, and payouts.",
};

export default function AdminBidsPage() {
  return (
    <React.Suspense>
      <ClientAdminBidsPage />
    </React.Suspense>
  );
}
