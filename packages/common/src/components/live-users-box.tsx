"use client";

import { IconUsers } from "@tabler/icons-react";
import type { LiveUsersPrediction } from "@repo/settings/live-users";
import { cn } from "@repo/ui/lib/utils";
import { useLiveUsersCount } from "../hooks/use-live-users";

export interface LiveUsersBoxProps {
  baseCount?: number;
  variance?: number;
  prediction?: LiveUsersPrediction | null;
  predictionRefreshUrl?: string;
  className?: string;
}

export function LiveUsersBox({
  baseCount = 1000,
  variance = 50,
  prediction = null,
  predictionRefreshUrl = "/api/v1/live-users",
  className,
}: LiveUsersBoxProps) {
  const { formatted } = useLiveUsersCount(
    baseCount,
    variance,
    prediction,
    predictionRefreshUrl,
  );

  return (
    <div
      className={cn(
        "relative flex w-full items-center justify-between overflow-hidden rounded-xl border-2 border-border/80 bg-linear-to-r from-card via-card to-emerald-950/15 px-3.5 py-2.5 shadow-xs transition-all duration-300 select-none",
        className,
      )}
    >
      <div className="pointer-events-none absolute -top-6 -right-6 size-24 rounded-full bg-emerald-500/10 blur-xl" />

      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/15 text-emerald-500 shadow-2xs">
          <IconUsers className="size-4.5" />
        </div>

        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-xs font-black tracking-tight text-foreground sm:text-sm">
              Online Players
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-baseline gap-1 pl-2">
        <span className="font-mono text-base font-black tracking-tight text-emerald-500 tabular-nums drop-shadow-2xs sm:text-lg dark:text-emerald-400">
          {formatted}
        </span>
      </div>
    </div>
  );
}
