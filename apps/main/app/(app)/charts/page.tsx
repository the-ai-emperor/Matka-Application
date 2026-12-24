import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientChartsPage } from "@/features/app/components/main-page-loaders";

export const metadata: Metadata = {
  title: `Result Charts - ${siteConfig.name}`,
  description: "Browse market result charts.",
};

export default function ChartsPage() {
  return (
    <React.Suspense>
      <ClientChartsPage />
    </React.Suspense>
  );
}
