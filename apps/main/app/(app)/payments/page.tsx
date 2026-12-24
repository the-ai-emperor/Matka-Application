import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientPaymentsPage } from "@/features/app/components/main-page-loaders";

export const metadata: Metadata = {
  title: `Payments - ${siteConfig.name}`,
  description: "Complete your instant UPI deposit payment.",
};

export default function PaymentsPage() {
  return (
    <React.Suspense>
      <ClientPaymentsPage />
    </React.Suspense>
  );
}
