import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminDeclareResultPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Declare Result - ${siteConfig.name} Admin`,
  description: "Preview outcomes and declare market open/close results.",
};

export default function AdminDeclareResultPage() {
  return (
    <React.Suspense>
      <ClientAdminDeclareResultPage />
    </React.Suspense>
  );
}
