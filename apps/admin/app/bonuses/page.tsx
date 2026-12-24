import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminBonusesPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Bonuses - ${siteConfig.name} Admin`,
  description: "Configure and track promotional bonuses and rewards.",
};

export default function AdminBonusesPage() {
  return (
    <React.Suspense>
      <ClientAdminBonusesPage />
    </React.Suspense>
  );
}
