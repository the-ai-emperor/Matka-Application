"use client";

import type { AdminBonusStats } from "@repo/bonuses/types";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { AdminBonusesOverviewStats } from "./admin-bonuses-overview-stats";
import { AdminBonusesTopTable } from "./admin-bonuses-top-table";

interface AdminBonusesOverviewTabProps {
  stats?: AdminBonusStats;
  isLoading?: boolean;
}

export function AdminBonusesOverviewTab({
  stats,
  isLoading = false,
}: AdminBonusesOverviewTabProps) {
  if (isLoading && !stats) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="space-y-2 rounded-xl border border-border/70 bg-card p-3.5"
            >
              <Skeleton className="h-4 w-24 rounded" />
              <Skeleton className="h-7 w-28 rounded" />
            </div>
          ))}
        </div>
        <div className="space-y-3 rounded-xl border border-border/70 bg-card p-4">
          <Skeleton className="h-5 w-40 rounded" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex justify-between border-b border-border/30 py-2 last:border-0"
            >
              <Skeleton className="h-4 w-32 rounded" />
              <Skeleton className="h-4 w-16 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const defaultStats: AdminBonusStats = stats ?? {
    totalActive: 0,
    totalInactive: 0,
    maxBonusRupees: 0,
    totalClaimedRupees: 0,
    totalClaimsCount: 0,
    topBonuses: [],
  };

  return (
    <div className="space-y-6">
      <AdminBonusesOverviewStats stats={defaultStats} />
      <AdminBonusesTopTable items={defaultStats.topBonuses} />
    </div>
  );
}

