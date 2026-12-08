import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { MobileChartsView } from "@/features/markets/components/mobile-charts-view";

export const metadata: Metadata = {
  title: `Result Charts - ${siteConfig.name}`,
  description: "Explore market result charts.",
};

export default function MobileChartsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="space-y-3">
          <Skeleton className="h-7 w-40 rounded" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      }
    >
      <MobileChartsView />
    </React.Suspense>
  );
}

