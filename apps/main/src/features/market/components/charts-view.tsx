"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconArrowLeft,
  IconBuildingStore,
  IconChevronRight,
} from "@tabler/icons-react";
import type { Market } from "@repo/markets/types";
import { buttonVariants } from "@repo/ui/components/ui/button";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import { cn } from "@repo/ui/lib/utils";

export interface ChartsViewProps {
  markets: readonly Market[];
  selectedMarketId?: string;
}

export function ChartsView({ markets, selectedMarketId }: ChartsViewProps) {
  const sortedMarkets = React.useMemo(
    () =>
      [...markets].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
      ),
    [markets],
  );

  const selectedMarket = React.useMemo(
    () => markets.find((m) => m.id === selectedMarketId),
    [markets, selectedMarketId],
  );

  if (selectedMarketId && selectedMarket) {
    return (
      <div className="space-y-4 pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/more/charts"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "border border-border",
            )}
          >
            <IconArrowLeft className="size-4" />
            <span>Back</span>
          </Link>
          <h1 className="truncate text-base font-bold tracking-wide text-foreground uppercase">
            {selectedMarket.name}
          </h1>
        </div>

        <Card className="border-border/70 shadow-xs">
          <CardContent className="flex min-h-40 flex-col items-center justify-center p-6 text-center">
            <p className="text-xs font-semibold text-foreground">
              Panel chart will be available soon.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-6">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <h1 className="truncate text-base font-bold text-foreground">
          Past Result Charts
        </h1>
      </div>

      <div className="space-y-2.5">
        <div className="grid gap-2">
          {sortedMarkets.map((m) => (
            <Link
              key={m.id}
              href={`/more/charts?id=${m.id}`}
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
      </div>
    </div>
  );
}
