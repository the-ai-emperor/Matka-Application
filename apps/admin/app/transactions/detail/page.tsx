import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminTransactionDetailPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Transaction Details - ${siteConfig.name} Admin`,
  description: "Inspect and manage transaction details.",
};

export default function AdminTransactionDetailPage() {
  return (
    <React.Suspense>
      <ClientAdminTransactionDetailPage />
    </React.Suspense>
  );
}

