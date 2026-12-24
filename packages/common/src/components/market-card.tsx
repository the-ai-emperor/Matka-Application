"use client";

import Link from "next/link";
import {
  IconChartBar,
  IconLock,
  IconPlayerPlayFilled,
} from "@tabler/icons-react";
import type {
  Market,
  MarketHoliday,
  MarketResultSummary,
} from "@repo/markets/types";
import {
  computeMarketStatus,
  formatResultString,
  isMarketRunning,
} from "@repo/markets/utils";
import { Card } from "@repo/ui/components/ui/card";
import { cn } from "@repo/ui/lib/utils";

export interface MarketCardProps {
  market: Market;
  holidays: readonly MarketHoliday[];
  now: Date;
  playHref?: string;
  chartsHref?: string;
  showPlayAction?: boolean;
  isMaintenance?: boolean;
  isUserActive?: boolean;
  result?: MarketResultSummary | null;
  resultText?: string;
}

export function MarketCard({
  market,
  holidays,
  now,
  playHref,
  chartsHref,
  showPlayAction = true,
  isMaintenance = false,
  isUserActive = true,
  result = null,
  resultText,
}: MarketCardProps) {
  const statusInfo = computeMarketStatus(market, [...holidays], result, now);
  const resolvedResultText = resultText ?? formatResultString(result);
  const isHoliday =
    statusInfo.isTodayHoliday || statusInfo.status === "holiday";
  const canPlay = !isMaintenance && isMarketRunning(statusInfo.status);
  const canPlayMarket = isUserActive && canPlay && Boolean(playHref);
  const isMarketOpened =
    statusInfo.status === "opened" || statusInfo.status === "open";
  const resolvedChartsHref = chartsHref ?? `/charts?id=${market.id}`;

  return (
    <Card
      className={cn(
        "group overflow-hidden rounded-xl border-2 p-0 transition-all select-none",
        canPlay
          ? "border-border/80 bg-linear-to-r from-card via-card to-emerald-950/15 shadow-xs"
          : "border-border/50 bg-muted/20 opacity-75 shadow-none",
      )}
    >
      <div className="flex items-center justify-between gap-2.5 p-2.5 sm:p-3">
        {/* Left: Chart Icon Button */}
        <Link
          href={resolvedChartsHref}
          title="View Market Charts"
          aria-label={`View ${market.name} market charts`}
          className={cn(
            "flex size-8.5 shrink-0 cursor-pointer items-center justify-center rounded-lg border shadow-2xs transition-transform active:scale-95 sm:size-9",
            canPlay
              ? "border-emerald-600/50 bg-emerald-700 text-white hover:bg-emerald-600"
              : "border-border/60 bg-muted/80 text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <IconChartBar className="size-4 sm:size-4.5" />
        </Link>

        {/* Center: Market Name, Result Numbers, Live Status Indicator */}
        <div className="flex min-w-0 flex-1 flex-col items-center justify-center space-y-0.5 overflow-hidden py-0.5 text-center">
          <div className="flex max-w-full items-center justify-center gap-1.5 px-1">
            {canPlayMarket && playHref ? (
              <Link
                href={playHref}
                className="block cursor-pointer truncate text-sm font-extrabold tracking-wide text-foreground uppercase transition-colors hover:text-primary sm:text-base"
                title={market.name}
              >
                {market.name}
              </Link>
            ) : (
              <span
                className="block truncate text-sm font-extrabold tracking-wide text-muted-foreground uppercase select-none sm:text-base"
                title={market.name}
              >
                {market.name}
              </span>
            )}
          </div>

          <div
            className={cn(
              "my-1.5 flex items-center justify-center py-0.5 font-mono text-sm font-black tracking-widest select-none sm:my-3 sm:text-base",
              canPlay ? "text-primary" : "text-muted-foreground",
            )}
          >
            {resolvedResultText.split("").map((char, index) => (
              <span
                key={index}
                className={canPlay ? "animate-string-char" : undefined}
                style={
                  canPlay ? { animationDelay: `${index * 65}ms` } : undefined
                }
              >
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </div>

          <div className="flex w-full flex-col items-center gap-1 text-foreground sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-5 sm:gap-y-1">
            <div className="flex items-center justify-center gap-1.5 sm:order-2">
              {canPlay ? (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-emerald-400 uppercase sm:text-[11px]">
                  <span className="relative flex size-1.5 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                  </span>
                  <span>
                    {isMarketOpened ? "Market Open" : "Market Running"}
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-rose-500 uppercase sm:text-[11px]">
                  <IconLock className="size-3 shrink-0" />
                  <span className="truncate">
                    {isHoliday
                      ? statusInfo.holidayReason || "Holiday"
                      : "Market Closed"}
                  </span>
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[10px] whitespace-nowrap sm:contents sm:text-xs">
              <span className="sm:order-1">
                OPEN: {statusInfo.formattedOpenTime}
              </span>
              <span className="text-muted-foreground/50 sm:hidden">•</span>
              <span className="sm:order-3">
                CLOSE: {statusInfo.formattedCloseTime}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Circular Play Button / Lock Button */}
        {showPlayAction && isUserActive && (
          <div className="shrink-0">
            {canPlay && playHref ? (
              <Link
                href={playHref}
                title="Play Now"
                className="animate-blink-play flex size-8.5 cursor-pointer items-center justify-center rounded-full border border-emerald-400 bg-green-600 text-white shadow-xs transition-transform active:scale-90 sm:size-9"
              >
                <IconPlayerPlayFilled className="ml-0.5 size-4 fill-current" />
              </Link>
            ) : (
              <div
                title={
                  isHoliday
                    ? statusInfo.holidayReason || "Holiday"
                    : "Market Closed (Locked)"
                }
                className="flex size-8.5 cursor-not-allowed items-center justify-center rounded-full border border-rose-500/30 bg-rose-500/10 text-rose-500 shadow-2xs sm:size-9"
              >
                <IconLock className="size-4 text-rose-500" />
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
