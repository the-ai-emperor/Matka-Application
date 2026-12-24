import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientFundsPage } from "@/features/app/components/main-page-loaders";

export const metadata: Metadata = {
  title: `Funds - ${siteConfig.name}`,
  description: "Deposit, withdraw, and inspect wallet transactions.",
};

export default function FundsPage() {
  return (
    <React.Suspense>
      <ClientFundsPage />
    </React.Suspense>
  );
}
