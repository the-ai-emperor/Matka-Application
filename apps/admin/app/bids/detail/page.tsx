import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminBidDetailPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Bet Details - ${siteConfig.name} Admin`,
  description: "Inspect and manage an individual market bet.",
};

export default function AdminBidDetailPage() {
  return (
    <React.Suspense>
      <ClientAdminBidDetailPage />
    </React.Suspense>
  );
}

