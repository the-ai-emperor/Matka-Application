import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminResultsPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Results - ${siteConfig.name} Admin`,
  description: "Published market results, P&L breakdown, and bet settlement.",
};

export default function AdminResultsPage() {
  return (
    <React.Suspense>
      <ClientAdminResultsPage />
    </React.Suspense>
  );
}
