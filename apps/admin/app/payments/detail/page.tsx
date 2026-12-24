import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminPaymentDetailPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Payment Details - ${siteConfig.name} Admin`,
  description: "Inspect gateway details and verify payment status.",
};

export default function AdminPaymentDetailPage() {
  return (
    <React.Suspense>
      <ClientAdminPaymentDetailPage />
    </React.Suspense>
  );
}

