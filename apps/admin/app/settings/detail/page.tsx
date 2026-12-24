import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminSettingsCategoryPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Settings - ${siteConfig.name} Admin`,
  description: "Configure dynamic app settings for this category.",
};

export default function AdminSettingsCategoryPage() {
  return (
    <React.Suspense>
      <ClientAdminSettingsCategoryPage />
    </React.Suspense>
  );
}

