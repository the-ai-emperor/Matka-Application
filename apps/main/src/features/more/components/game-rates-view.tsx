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
            render={<Link href="/more" />}
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Button>
          <h1 className="truncate font-heading text-base font-bold text-foreground sm:text-lg">
            Game Rates
          </h1>
        </div>
      </div>

      <Card className="border-border/80 bg-card shadow-xs">
        <CardHeader className="border-b border-border/40 pb-2.5">
          <CardTitle className="flex items-center gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">
            <IconTrophy className="size-4 text-primary" />
            <span>Standard Winning Rates</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border/40 p-0">
          {defaultRates.map((item) => {
            const multiplier = getEffectiveMultiplier(
              item.baseValue,
              item.rateValue,
            );
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-foreground">
                      {item.gameName}
                    </span>
                    {item.isFeatured && (
                      <Badge
                        variant="outline"
                        className="border-amber-500/30 bg-amber-500/10 text-[10px] font-bold text-amber-500"
                      >
                        Popular
                      </Badge>
                    )}
                  </div>
                  {item.description && (
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-col items-end gap-0.5">
                  <span className="rounded-md border border-primary/25 bg-primary/10 px-2.5 py-0.5 font-mono text-xs font-bold text-primary">
                    {formatRatio(item.baseValue, item.rateValue)}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {multiplier}x payout
                  </span>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {marketRateGroups.length > 0 && (
        <div className="space-y-2.5">
          <h2 className="flex items-center gap-1.5 px-0.5 text-xs font-bold tracking-wider text-muted-foreground uppercase">
            <IconBuildingStore className="size-3.5 text-primary" />
            <span>Market Custom Rates</span>
          </h2>

          <div className="space-y-2">
            {marketRateGroups.map(({ market, rates: mRates }) => {
              const isOpen = Boolean(expandedMarkets[market.id]);
              return (
                <Card
                  key={market.id}
                  className="overflow-hidden border-border/80 bg-card shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => toggleMarket(market.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-sm font-bold text-foreground">
                        {market.name}
                      </span>
                      <Badge
                        variant="outline"
                        className="border-border text-[10px] font-semibold text-muted-foreground"
                      >
                        {mRates.length} rate{mRates.length === 1 ? "" : "s"}
                      </Badge>
                    </div>
                    <IconChevronDown
                      className={cn(
                        "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                        isOpen && "rotate-180",
                      )}
                    />
                  </button>

                  {isOpen && (
                    <CardContent className="divide-y divide-border/40 border-t border-border/40 p-0">
                      {mRates.map((rate) => {
                        const multiplier = getEffectiveMultiplier(
                          rate.baseValue,
                          rate.rateValue,
                        );
                        return (
                          <div
                            key={rate.id}
                            className="flex items-center justify-between gap-3 px-4 py-2.5"
                          >
                            <div className="min-w-0">
                              <span className="block truncate text-xs font-semibold text-foreground">
                                {rate.gameName}
                              </span>
                              {rate.description && (
                                <span className="block truncate text-[11px] text-muted-foreground">
                                  {rate.description}
                                </span>
                              )}
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className="font-mono text-[11px] text-muted-foreground">
                                {multiplier}x
                              </span>
                              <span className="rounded border border-primary/20 bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary">
                                {formatRatio(rate.baseValue, rate.rateValue)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

