"use client";

import {
  IconAlertCircle,
  IconDice5,
  IconLock,
  IconPlayerPlay,
  IconRefresh,
} from "@tabler/icons-react";
import { landingSettings } from "@/config/settings";
import { useLandingData } from "@/context/landing-data-context";
import { formatLandingResult, getMarketDisplayStatus } from "@/lib/landing-api";
import { MarketsLoadingSkeleton } from "./markets-skeleton";

export function MarketingLiveMarkets() {
  const {
    markets,
    holidays,
    resultsMap,
    now,
    isLoading,
    isRefreshing,
    error,
    refresh,
  } = useLandingData();

  if (isLoading && markets.length === 0) {
    return <MarketsLoadingSkeleton />;
  }

  return (
    <section
      id="markets"
      aria-labelledby="markets-heading"
      className="relative border-t border-border/40 bg-card/25 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="mb-8 space-y-2 text-center sm:mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1 text-xs font-bold tracking-wider text-primary uppercase">
            <IconDice5
              className="size-4"
              aria-hidden="true"
            />
            <span>Market Results</span>
            {markets.length > 0 && (
              <>
                <span className="size-1 rounded-full bg-primary/60" />
                <span className="font-mono text-[11px] font-semibold text-primary/90">
                  {markets.length} Markets
                </span>
              </>
            )}
          </div>

          <div className="flex items-center justify-center gap-3">
            <h2
              id="markets-heading"
              className="font-heading text-2xl font-black tracking-tight text-foreground uppercase sm:text-3xl md:text-4xl"
            >
              Live Market Results
            </h2>
            <button
              type="button"
              onClick={refresh}
              disabled={isRefreshing}
              className="inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-card/80 text-muted-foreground transition-all hover:border-primary/50 hover:text-foreground disabled:opacity-50"
              title="Refresh Live Markets"
              aria-label="Refresh Live Markets"
            >
              <IconRefresh
                className={`size-4 ${isRefreshing ? "animate-spin text-primary" : ""}`}
                aria-hidden="true"
              />
            </button>
          </div>

          <p className="mx-auto max-w-lg text-sm text-muted-foreground sm:text-base">
            Today&apos;s live draw results and timings for all{" "}
            {landingSettings.appName} markets.
          </p>
        </div>

        {/* Error State */}
        {error && markets.length === 0 && (
          <div className="mx-auto max-w-md space-y-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
            <IconAlertCircle
              className="mx-auto size-8 text-destructive"
              aria-hidden="true"
            />
            <p className="text-sm font-semibold text-foreground">
              Unable to load live markets at the moment.
            </p>
            <p className="text-xs text-muted-foreground">{error}</p>
            <button
              type="button"
              onClick={refresh}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold tracking-wider text-primary-foreground uppercase transition-opacity hover:opacity-95"
            >
              <IconRefresh
                className="size-3.5"
                aria-hidden="true"
              />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Empty State */}
        {!error && markets.length === 0 && (
          <div className="mx-auto max-w-md rounded-2xl border border-border/50 bg-card/40 p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No markets found for today.
            </p>
          </div>
        )}

        {/* Live Markets Cards Grid */}
        {markets.length > 0 && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
            {markets.map((market) => {
              const result = resultsMap[market.id] ?? null;
              const resInfo = formatLandingResult(result);
              const timing = getMarketDisplayStatus(
                market,
                holidays,
                result,
                now,
              );
              const isBettingRestricted =
                timing.status === "closed" ||
                timing.status === "holiday" ||
                timing.status === "inactive";

              return (
                <div
                  key={market.id}
                  className="flex items-center justify-between rounded-2xl border border-border/60 bg-card/75 p-4 transition-all hover:border-primary/40 hover:bg-card hover:shadow-lg hover:shadow-primary/5 sm:p-5"
                >
                  {/* Market info */}
                  <div className="min-w-0 flex-1 pr-3">
                    <div className="flex items-center gap-2">
                      <h3 className="font-heading truncate text-sm font-bold tracking-wide text-foreground sm:text-base">
                        {market.name}
                      </h3>
                    </div>

                    {/* Result Monospace Display */}
                    <div className="my-1.5 flex items-center gap-2.5 sm:my-2">
                      <span
                        className={`font-mono text-lg font-black tracking-wider sm:text-2xl ${
                          resInfo.status === "full"
                            ? "text-emerald-400"
                            : resInfo.status === "half"
                              ? "text-amber-400"
                              : "font-semibold text-muted-foreground/50"
                        }`}
                      >
                        {resInfo.display}
                      </span>
                    </div>

                    {/* Market Time */}
                    <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground sm:text-sm">
                      <span>{timing.openTimeFormatted}</span>
                      <span className="text-muted-foreground/40">•</span>
                      <span>{timing.closeTimeFormatted}</span>
                    </p>
                  </div>

                  {/* Play / Closed action */}
                  <div className="flex h-full shrink-0 flex-col items-stretch justify-between gap-2 pl-2">
                    {isBettingRestricted ? (
                      <button
                        type="button"
                        disabled
                        className="inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-border/50 bg-muted/40 px-3.5 py-2 text-xs font-bold text-muted-foreground/60 opacity-60 select-none sm:px-4 sm:py-2.5 sm:text-sm"
                        title="Betting is closed for today"
                      >
                        <span>Closed</span>
                        <IconLock
                          className="size-3.5 sm:size-4"
                          aria-hidden="true"
                        />
                      </button>
                    ) : (
                      <a
                        href={landingSettings.appUrl}
                        title={`Play ${market.name}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-primary/20 bg-primary/10 px-3.5 py-2 text-xs font-bold text-primary shadow-sm transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground active:scale-95 sm:px-4 sm:py-2.5 sm:text-sm"
                      >
                        <span>Play</span>
                        <IconPlayerPlay
                          className="size-3.5 fill-current sm:size-4"
                          aria-hidden="true"
                        />
                      </a>
                    )}

                    <span
                      className={`shrink-0 rounded border px-2 py-0.5 text-center text-[10px] font-bold tracking-wider uppercase ${timing.badgeClass}`}
                    >
                      {timing.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-10 text-center">
          <a
            href={landingSettings.appUrl}
            className="group inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline sm:text-base"
          >
            <span>Open all markets live on {landingSettings.appName}</span>
            <IconPlayerPlay
              className="size-3.5 fill-current transition-transform group-hover:translate-x-0.5 sm:size-4"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
