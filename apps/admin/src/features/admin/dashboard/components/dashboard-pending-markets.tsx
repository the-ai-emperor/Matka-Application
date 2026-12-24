"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconArrowRight,
  IconCheck,
  IconClock,
  IconSpeakerphone,
} from "@tabler/icons-react";
import { formatTimeTo12Hour } from "@repo/markets/utils";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import type { PendingMarketItem } from "../types";

export interface DashboardPendingMarketsProps {
  pendingMarkets: PendingMarketItem[];
  selectedDate?: string;
  isLoading?: boolean;
}

export function DashboardPendingMarkets({
  pendingMarkets,
  selectedDate,
  isLoading = false,
}: DashboardPendingMarketsProps) {
  const declareHref = selectedDate
    ? `/declare-result?date=${encodeURIComponent(selectedDate)}`
    : "/declare-result";
  return (
    <Card className="flex h-[480px] flex-col border-border/70 shadow-2xs">
      <CardHeader className="flex shrink-0 flex-row items-center justify-between border-b border-border/60 px-3.5 py-2.5">
        <CardTitle className="flex items-center gap-1.5 font-heading text-xs font-bold text-foreground sm:text-sm">
          <div className="rounded-md border border-amber-500/20 bg-amber-500/10 p-1 text-amber-600 dark:text-amber-400">
            <IconSpeakerphone className="size-3.5" />
          </div>
          <span>Pending Result Markets</span>
          <span className="text-[11px] font-normal text-muted-foreground">
            ({pendingMarkets.length})
          </span>
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href={declareHref} />}
          className="h-6 gap-1 px-2 text-xs font-semibold text-primary hover:text-primary"
        >
          <span>Declare Result</span>
          <IconArrowRight className="size-3" />
        </Button>
      </CardHeader>
      <CardContent className="min-h-0 flex-1 divide-y divide-border/60 overflow-y-auto p-0">
        {isLoading ? (
          <>
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-2 px-3 py-2.5"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-36 rounded" />
                  <Skeleton className="h-3 w-28 rounded" />
                </div>
                <Skeleton className="h-7 w-24 shrink-0 rounded-md" />
              </div>
            ))}
          </>
        ) : pendingMarkets.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center space-y-1.5 p-8 text-center text-xs text-muted-foreground">
            <div className="flex size-8 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
              <IconCheck className="size-4" />
            </div>
            <p className="font-semibold text-foreground">
              All Market Results Declared
            </p>
            <p className="text-[11px]">
              No active markets are currently awaiting result declaration.
            </p>
          </div>
        ) : (
          pendingMarkets.map(({ market, isHalfDeclared, result }) => (
            <div
              key={market.id}
              className="flex items-center justify-between gap-2 p-2.5 text-xs transition-colors hover:bg-muted/30 sm:px-3"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h4 className="truncate font-bold text-foreground">
                    {market.name}
                  </h4>
                  {isHalfDeclared ? (
                    <Badge
                      variant="outline"
                      className="border-blue-500/25 bg-blue-500/10 px-1.5 py-0 text-[9px] font-bold text-blue-600 dark:text-blue-400"
                    >
                      Open:{" "}
                      {result?.openPanna || result?.openDigit || "Declared"}
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="border-amber-500/25 bg-amber-500/10 px-1.5 py-0 text-[9px] font-bold text-amber-600 dark:text-amber-400"
                    >
                      Open Pending
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                  <IconClock className="size-3 shrink-0 text-muted-foreground" />
                  <span>
                    {formatTimeTo12Hour(market.openingTime)} -{" "}
                    {formatTimeTo12Hour(market.closingTime)}
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                <Button
                  size="xs"
                  variant="outline"
                  nativeButton={false}
                  render={<Link href={declareHref} />}
                  className="h-7 cursor-pointer gap-1 border-primary/30 px-2.5 text-[11px] font-bold text-primary shadow-2xs hover:bg-primary/10"
                >
                  <IconSpeakerphone className="size-3 text-primary" />
                  <span>Declare Result</span>
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
