"use client";

import * as React from "react";
import { IconGift, IconTrophy, IconUsers } from "@tabler/icons-react";
import type { AdminReferralKPIs } from "@repo/referrals/types";
import { Skeleton } from "@repo/ui/components/ui/skeleton";

interface AdminReferralsKPIProps {
  stats?: AdminReferralKPIs | null;
  isLoading: boolean;
}

export function AdminReferralsKPI({
  stats,
  isLoading,
}: AdminReferralsKPIProps) {
  const topReferrerDisplay = stats?.topReferrer
    ? `${stats.topReferrer.name} (${stats.topReferrer.count})`
    : "None";

  const cards = [
    {
      title: "Total",
      value: stats?.totalReferrals ?? 0,
      icon: (
        <IconGift className="size-4 text-emerald-600 dark:text-emerald-400" />
      ),
      boxClass: "bg-emerald-500/10 border-emerald-500/25",
      isText: false,
    },
    {
      title: "Active Referrers",
      value: stats?.totalReferrers ?? 0,
      icon: <IconUsers className="size-4 text-blue-600 dark:text-blue-400" />,
      boxClass: "bg-blue-500/10 border-blue-500/25",
      isText: false,
    },
    {
      title: "Top Referrer",
      value: topReferrerDisplay,
      icon: (
        <IconTrophy className="size-4 text-amber-600 dark:text-amber-400" />
      ),
      boxClass: "bg-amber-500/10 border-amber-500/25",
      isText: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
      {cards.map((c) => (
        <div
          key={c.title}
          className="flex flex-col justify-between rounded-xl border border-border/70 bg-card p-3 shadow-2xs transition-colors hover:border-border"
        >
          <span className="block text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {c.title}
          </span>
          <div className="mt-2 flex items-center justify-between pt-0.5">
            <div
              className={`flex size-7 shrink-0 items-center justify-center rounded-lg border ${c.boxClass}`}
            >
              {c.icon}
            </div>
            <div
              className={`truncate pl-2 text-right font-bold text-foreground ${
                c.isText ? "text-xs font-medium" : "font-mono text-base"
              }`}
              title={typeof c.value === "string" ? c.value : undefined}
            >
              {isLoading ? (
                <Skeleton
                  className={`ml-auto h-5 rounded ${c.isText ? "w-24" : "w-12"}`}
                />
              ) : (
                c.value
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

