"use client";

import * as React from "react";
import {
  IconCheck,
  IconReceipt,
  IconTrendingUp,
  IconX,
} from "@tabler/icons-react";
import type { AdminBonusStats } from "@repo/bonuses/types";

const IN_NUM_FMT = new Intl.NumberFormat("en-IN");

export function AdminBonusesOverviewStats({
  stats,
}: {
  stats: AdminBonusStats;
}) {
  return (
    <div className="space-y-2.5">
      <h2 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
        Basic overview
      </h2>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="flex flex-col justify-between rounded-xl border border-border/70 bg-card p-3.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Total Active
            </span>
            <span className="rounded-md bg-emerald-500/10 p-1 text-emerald-500">
              <IconCheck className="size-3.5" />
            </span>
          </div>
          <span className="mt-2 font-mono text-xl font-bold text-foreground">
            {stats.totalActive}
          </span>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-border/70 bg-card p-3.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Total Inactive
            </span>
            <span className="rounded-md bg-muted p-1 text-muted-foreground">
              <IconX className="size-3.5" />
            </span>
          </div>
          <span className="mt-2 font-mono text-xl font-bold text-muted-foreground">
            {stats.totalInactive}
          </span>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-border/70 bg-card p-3.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Maximum Bonus
            </span>
            <span className="rounded-md bg-amber-500/10 p-1 text-amber-500">
              <IconTrendingUp className="size-3.5" />
            </span>
          </div>
          <span className="mt-2 font-mono text-xl font-bold text-emerald-500">
            ₹{IN_NUM_FMT.format(stats.maxBonusRupees)}
          </span>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-border/70 bg-card p-3.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Total Claimed
            </span>
            <span className="rounded-md bg-primary/10 p-1 text-primary">
              <IconReceipt className="size-3.5" />
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
            <span className="font-mono text-xl font-bold text-foreground">
              ₹{IN_NUM_FMT.format(stats.totalClaimedRupees)}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              ({stats.totalClaimsCount} claims)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

