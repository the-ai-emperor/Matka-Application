import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminBonusDetailPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Bonus Details - ${siteConfig.name} Admin`,
  description: "Bonus campaign configuration and claims audit ledger.",
};

export default function AdminBonusDetailPage() {
  return (
    <React.Suspense>
      <ClientAdminBonusDetailPage />
    </React.Suspense>
  );
}

