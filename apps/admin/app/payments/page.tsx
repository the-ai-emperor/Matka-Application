import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminPaymentsPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Payments - ${siteConfig.name} Admin`,
  description: "Inspect and verify automatic MXPay deposit payments.",
};

export default function AdminPaymentsPage() {
  return (
    <React.Suspense>
      <ClientAdminPaymentsPage />
    </React.Suspense>
  );
}
