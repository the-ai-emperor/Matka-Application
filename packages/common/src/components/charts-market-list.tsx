"use client";

import * as React from "react";
import Link from "next/link";
import { IconBuildingStore, IconChevronRight } from "@tabler/icons-react";
import type { Market } from "@repo/markets/types";

export interface ChartsMarketListProps {
  markets: readonly Market[];
  baseHref?: string;
}

export function ChartsMarketList({
  markets,
  baseHref = "/more/charts",
}: ChartsMarketListProps) {
  const sortedMarkets = React.useMemo(
    () =>
      [...markets].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
      ),
    [markets],
  );

  if (sortedMarkets.length === 0) {
    return (
      <div className="rounded-xl border border-border/70 bg-card p-6 text-center text-xs text-muted-foreground">
        No markets available.
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      {sortedMarkets.map((m) => (
        <Link
          key={m.id}
          href={`${baseHref}?id=${encodeURIComponent(m.id)}`}
          className="group flex w-full cursor-pointer items-center justify-between rounded-xl border border-border/70 bg-card p-3 text-left shadow-2xs transition-all hover:bg-muted/40"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary transition-transform group-hover:scale-105">
              <IconBuildingStore className="size-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-xs font-bold text-foreground sm:text-sm">
                  {m.name}
                </h3>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 text-primary">
            <span className="hidden text-xs font-semibold sm:inline">
              Panel Chart
            </span>
            <IconChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </div>
        </Link>
      ))}
    </div>
  );
}

