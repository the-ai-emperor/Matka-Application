import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminReferralsPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Referrals - ${siteConfig.name} Admin`,
  description: "Referral activity, tracking, and rewards.",
};

export default function AdminReferralsPage() {
  return (
    <React.Suspense>
      <ClientAdminReferralsPage />
    </React.Suspense>
  );
}
