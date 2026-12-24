"use client";

import Link from "next/link";
import {
  IconArrowLeft,
  IconBolt,
  IconLock,
  IconPlayerPlayFilled,
} from "@tabler/icons-react";
import type {
  GameRate,
  Market,
  MarketComputedStatus,
} from "@repo/markets/types";
import {
  STANDARD_GAMES,
  isPreOpenOnlyGame,
  resolveEffectiveRate,
} from "@repo/markets/utils";
import { buttonVariants } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";
import { GameTypeLogo } from "./game-type-logo";

export interface MarketGamesGridProps {
  market: Market;
  computedStatus: MarketComputedStatus;
  rates: readonly GameRate[];
}

export function MarketGamesGrid({
  market,
  computedStatus,
  rates,
}: MarketGamesGridProps) {
  const isMarketOpenNow = computedStatus.status === "opened";

  return (
    <div className="space-y-4">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "border border-border",
            )}
          >
            <IconArrowLeft className="size-4" />
            <span>Back</span>
          </Link>
          <h1 className="truncate text-base font-bold tracking-wide text-foreground uppercase">
            {market.name.toUpperCase()}
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {STANDARD_GAMES.map((game) => {
          const effective = resolveEffectiveRate(rates, game.type, market.id);
          const isDisabled = isPreOpenOnlyGame(game.type) && isMarketOpenNow;

          if (isDisabled) {
            return (
              <div
                key={game.type}
                className="flex cursor-not-allowed flex-col justify-between rounded-xl border border-border bg-card p-3.5 select-none"
              >
                <div className="space-y-1.5">
                  <GameTypeLogo
                    gameType={game.type}
                    size="sm"
                  />
                  <h4 className="line-clamp-1 text-xs font-bold text-foreground">
                    {game.name}
                  </h4>
                </div>

                <div className="mt-1 flex items-center justify-between pt-3">
                  <span className="rounded border border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-rose-500">
                    Closed (Market Open)
                  </span>
                  <IconLock className="size-3.5 text-muted-foreground" />
                </div>
              </div>
            );
          }

          const isCustomRate = effective.source === "market";

          return (
            <Link
              key={game.type}
              href={`/market?id=${encodeURIComponent(market.id)}&game=${encodeURIComponent(game.type)}`}
              className="group flex flex-col justify-between rounded-xl border border-border/70 bg-card p-3.5 transition-all duration-150 select-none hover:border-primary/50 hover:shadow-md active:scale-[0.98]"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <GameTypeLogo
                    gameType={game.type}
                    size="sm"
                    className="transition-transform group-hover:scale-105"
                  />
                  {isCustomRate && (
                    <span className="inline-flex items-center gap-0.5 rounded border border-amber-500/30 bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-500">
                      <IconBolt className="size-2.5" />
                      Custom
                    </span>
                  )}
                </div>
                <h4 className="line-clamp-1 text-xs font-bold text-foreground transition-colors group-hover:text-primary">
                  {game.name}
                </h4>
              </div>

              <div className="mt-1 flex items-center justify-between pt-3">
                <span className="rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold text-emerald-400">
                  {effective.rateDisplay}
                </span>
                <div className="flex size-5 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <IconPlayerPlayFilled className="size-2.5 fill-current" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
