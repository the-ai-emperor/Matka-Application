import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminGameRateDetailPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Game Rate Details - ${siteConfig.name} Admin`,
  description: "Inspect and update payout multiplier details.",
};

export default function AdminGameRateDetailPage() {
  return (
    <React.Suspense>
      <ClientAdminGameRateDetailPage />
    </React.Suspense>
  );
}

