"use client";

import {
  IconCrown,
  IconDice,
  IconPlayerPlay,
  IconSparkles,
} from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";
import { landingSettings } from "@/config/settings";
import { useLandingData } from "@/context/landing-data-context";
import { resolveDisplayRates } from "@/lib/landing-api";

export function MarketingGameRates() {
  const { rates, isRatesLoading } = useLandingData();
  const displayRates = resolveDisplayRates(rates);

  return (
    <section
      id="rates"
      aria-labelledby="rates-heading"
      className="relative border-t border-border/40 bg-background/50 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mb-8 space-y-2 text-center sm:mb-10">
          <h2
            id="rates-heading"
            className="font-heading text-2xl font-black tracking-tight text-foreground uppercase sm:text-3xl md:text-4xl"
          >
            Game Rates
          </h2>
          <div className="flex items-center justify-center gap-3">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-primary/60" />
            <div className="rounded-full border border-primary/40 bg-primary/20 p-1.5 text-primary">
              <IconCrown
                className="size-4"
                aria-hidden="true"
              />
            </div>
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-primary/60" />
          </div>
        </div>

        {/* Rates Table */}
        <div className="overflow-hidden rounded-2xl border border-primary/40 bg-card/90 shadow-xl shadow-primary/5 backdrop-blur-md">
          <div className="grid grid-cols-3 items-center border-b border-border/70 bg-muted/60 px-4 py-3 text-[11px] font-bold tracking-wider text-muted-foreground uppercase sm:text-xs">
            <div>GAME TYPE</div>
            <div className="text-center">BASE VALUE</div>
            <div className="text-right">RATE VALUE</div>
          </div>

          {isRatesLoading ? (
            <div
              className="divide-y divide-border/40"
              aria-busy="true"
            >
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="grid animate-pulse grid-cols-3 items-center px-4 py-3.5"
                >
                  <div className="h-4 w-28 rounded bg-muted/60" />
                  <div className="mx-auto h-4 w-10 rounded bg-muted/50" />
                  <div className="ml-auto h-4 w-16 rounded bg-muted/60" />
                </div>
              ))}
            </div>
          ) : displayRates.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-muted-foreground">
              Live default game rates are currently unavailable.
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {displayRates.map((rate) => (
                <div
                  key={rate.type}
                  className={cn(
                    "grid grid-cols-3 items-center px-4 py-3 text-xs transition-colors sm:py-3.5 sm:text-sm",
                    rate.highlight
                      ? "border-l-4 border-l-primary bg-primary/15 font-black text-foreground"
                      : "font-semibold text-foreground/90 hover:bg-muted/40",
                  )}
                >
                  <div className="flex items-center gap-2 truncate">
                    {rate.highlight ? (
                      <IconSparkles
                        className="size-4 shrink-0 animate-pulse text-primary"
                        aria-hidden="true"
                      />
                    ) : (
                      <IconDice
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{rate.type}</span>
                    {rate.highlight && (
                      <span className="hidden rounded-full bg-primary px-2 py-0.5 text-[9px] font-black tracking-wider text-primary-foreground uppercase sm:inline-block">
                        Jackpot
                      </span>
                    )}
                  </div>
                  <div className="text-center font-mono font-bold text-muted-foreground">
                    ₹{rate.bet}
                  </div>
                  <div className="text-right font-mono text-sm font-black text-primary sm:text-base">
                    ₹{rate.win.toLocaleString("en-IN")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="mt-6 text-center">
          <a href={landingSettings.appUrl}>
            <Button
              size="lg"
              className="h-11 bg-primary px-8 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-transform hover:brightness-110 active:scale-95"
            >
              <IconPlayerPlay
                className="size-4 fill-current"
                aria-hidden="true"
              />
              Play Online Now
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
}
