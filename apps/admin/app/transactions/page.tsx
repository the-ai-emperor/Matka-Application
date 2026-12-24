import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminTransactionsPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Transactions - ${siteConfig.name} Admin`,
  description: "View and manage platform transactions.",
};

export default function AdminTransactionsPage() {
  return (
    <React.Suspense>
      <ClientAdminTransactionsPage />
    </React.Suspense>
  );
}
