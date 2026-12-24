import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { AdminSettingsCategoryLoader } from "@/features/admin/settings/components/admin-settings-category-loader";

export const metadata: Metadata = {
  title: `Settings - ${siteConfig.name} Admin`,
  description: "Configure dynamic app settings for this category.",
};

export default function AdminSettingsCategoryPage() {
  return (
    <React.Suspense
      fallback={
        <div className="space-y-4 p-1">
          <div className="flex items-center gap-3 border-b border-border/40 pb-3">
            <Skeleton className="h-8 w-24 rounded-md" />
            <Skeleton className="size-9 rounded-xl" />
            <Skeleton className="h-6 w-36 rounded" />
          </div>
          <Skeleton className="h-56 w-full rounded-xl" />
        </div>
      }
    >
      <AdminSettingsCategoryLoader />
    </React.Suspense>
  );
}

