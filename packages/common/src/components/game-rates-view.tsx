"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconArrowLeft,
  IconBuildingStore,
  IconChevronDown,
  IconTrophy,
} from "@tabler/icons-react";
import type { GameRate, Market } from "@repo/markets/types";
import {
  compareGameRates,
  getEffectiveMultiplier,
  STANDARD_GAMES,
} from "@repo/markets/utils";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { cn } from "@repo/ui/lib/utils";

export interface GameRatesViewProps {
  markets: Market[];
  rates: GameRate[];
}

interface DisplayRateItem {
  key: string;
  gameName: string;
  description: string | null;
  baseValue: number;
  rateValue: number;
  isFeatured: boolean;
}

function buildDefaultRates(rates: GameRate[]): DisplayRateItem[] {
  const globalMap = new Map<string, GameRate>();
  for (const rate of rates) {
    if (!rate.marketId && rate.isActive && !rate.isDeleted) {
      globalMap.set(rate.gameType, rate);
    }
  }

  return STANDARD_GAMES.map((def) => {
    const dbRate = globalMap.get(def.type);
    return {
      key: def.type,
      gameName: dbRate?.gameName || def.name,
      description: dbRate?.description ?? null,
      baseValue: dbRate?.baseValue ?? def.defaultBase,
      rateValue: dbRate?.rateValue ?? def.defaultRate,
      isFeatured: dbRate?.isFeatured ?? false,
    };
  });
}

function formatRatio(baseValue: number, rateValue: number): string {
  const displayBase = baseValue === 1 ? 10 : baseValue;
  const displayPayout = baseValue === 1 ? rateValue * 10 : rateValue;
  return `₹${displayBase.toLocaleString("en-IN")} → ₹${displayPayout.toLocaleString("en-IN")}`;
}

export function GameRatesView({ markets, rates }: GameRatesViewProps) {
  const defaultRates = React.useMemo(() => buildDefaultRates(rates), [rates]);

  const marketRateGroups = React.useMemo(() => {
    const grouped = new Map<string, GameRate[]>();
    for (const rate of rates) {
      if (rate.marketId && rate.isActive && !rate.isDeleted) {
        const existing = grouped.get(rate.marketId) ?? [];
        existing.push(rate);
        grouped.set(rate.marketId, existing);
      }
    }

    return markets
      .map((market) => {
        const list = (grouped.get(market.id) ?? [])
          .slice()
          .sort(compareGameRates);
        return { market, rates: list };
      })
      .filter((entry) => entry.rates.length > 0);
  }, [markets, rates]);

  const [expandedMarkets, setExpandedMarkets] = React.useState<
    Record<string, boolean>
  >({});

  const toggleMarket = (marketId: string) => {
    setExpandedMarkets((prev) => ({
      ...prev,
      [marketId]: !prev[marketId],
    }));
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            className="h-8 shrink-0 gap-1.5 border border-border text-xs"
            nativeButton={false}
            render={<Link href="/" />}
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Button>
          <h1 className="font-heading truncate text-base font-bold text-foreground sm:text-lg">
            Game Rates
          </h1>
        </div>
      </div>

      <Card className="border-border/70 bg-card/85 shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">
            <IconTrophy className="size-4 text-primary" />
            <span>Standard Market Rates</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border/50 p-0">
          {defaultRates.map((rate) => {
            const mult = getEffectiveMultiplier(rate.baseValue, rate.rateValue);
            return (
              <div
                key={rate.key}
                className={cn(
                  "flex items-center justify-between gap-3 px-4 py-3 text-xs",
                  rate.isFeatured && "bg-primary/5",
                )}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-foreground">
                      {rate.gameName}
                    </span>
                    {rate.isFeatured ? (
                      <Badge
                        variant="default"
                        className="h-4 px-1.5 text-[9px]"
                      >
                        Featured
                      </Badge>
                    ) : null}
                  </div>
                  {rate.description ? (
                    <p className="text-[11px] text-muted-foreground">
                      {rate.description}
                    </p>
                  ) : null}
                </div>

                <div className="shrink-0 text-right">
                  <div className="font-mono text-xs font-bold text-primary">
                    {formatRatio(rate.baseValue, rate.rateValue)}
                  </div>
                  <div className="font-mono text-[10px] text-muted-foreground">
                    {mult}x
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {marketRateGroups.length > 0 ? (
        <div className="space-y-2.5">
          <h2 className="px-1 text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Market-Specific Rates
          </h2>
          {marketRateGroups.map(({ market, rates: mRates }) => {
            const isExpanded = Boolean(expandedMarkets[market.id]);
            return (
              <Card
                key={market.id}
                className="overflow-hidden border-border/70 bg-card/80 shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => toggleMarket(market.id)}
                  className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted/30"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <IconBuildingStore className="size-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-foreground">
                        {market.name}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {mRates.length} custom rate
                        {mRates.length === 1 ? "" : "s"}
                      </div>
                    </div>
                  </div>
                  <IconChevronDown
                    className={cn(
                      "size-4 text-muted-foreground transition-transform",
                      isExpanded && "rotate-180",
                    )}
                  />
                </button>
                {isExpanded ? (
                  <CardContent className="divide-y divide-border/50 border-t border-border/50 p-0">
                    {mRates.map((rate) => (
                      <div
                        key={rate.id}
                        className="flex items-center justify-between px-4 py-2.5 text-xs"
                      >
                        <span className="font-semibold text-foreground">
                          {rate.gameName}
                        </span>
                        <span className="font-mono font-bold text-primary">
                          {formatRatio(rate.baseValue, rate.rateValue)}
                        </span>
                      </div>
                    ))}
                  </CardContent>
                ) : null}
              </Card>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
