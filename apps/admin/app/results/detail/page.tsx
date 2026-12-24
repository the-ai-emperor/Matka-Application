import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminResultDetailPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Result Details - ${siteConfig.name} Admin`,
  description: "Detailed market result P&L and settled bets breakdown.",
};

export default function AdminResultDetailPage() {
  return (
    <React.Suspense>
      <ClientAdminResultDetailPage />
    </React.Suspense>
  );
}

