import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminUserDetailPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `User Details - ${siteConfig.name} Admin`,
  description: "Inspect and manage user profile, wallet, and bets.",
};

export default function AdminUserDetailPage() {
  return (
    <React.Suspense>
      <ClientAdminUserDetailPage />
    </React.Suspense>
  );
}

