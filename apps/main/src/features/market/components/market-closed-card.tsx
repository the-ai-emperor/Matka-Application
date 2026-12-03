"use client";

import Link from "next/link";
import {
  IconArrowLeft,
  IconCalendarOff,
  IconClock,
  IconLock,
} from "@tabler/icons-react";
import type { Market, MarketComputedStatus } from "@repo/markets/types";
import { buttonVariants } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { cn } from "@repo/ui/lib/utils";

export interface MarketClosedCardProps {
  market?: Market;
  statusInfo?: MarketComputedStatus;
  title?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
}

export function MarketClosedCard({
  market,
  statusInfo,
  title,
  description,
  backHref = "/",
  backLabel = "Go back",
}: MarketClosedCardProps) {
  const isHoliday = statusInfo?.status === "holiday";
  const resolvedTitle =
    title || (isHoliday ? "Market on Holiday" : "Market Closed for Today");
  const resolvedDesc =
    description ??
    (isHoliday
      ? statusInfo?.holidayReason ||
        "Today has been declared a holiday for this market. Bidding is suspended."
      : "");
  const Icon = isHoliday ? IconCalendarOff : IconLock;

  return (
    <div className="space-y-4">
      <Card className="border-border/70 shadow-xs">
        {market && (
          <CardHeader className="border-b border-border/50 pb-3">
            <div className="flex items-center gap-3">
              <Link
                href={backHref}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "border border-border",
                )}
              >
                <IconArrowLeft className="size-4" />
                <span>Back</span>
              </Link>
              <div>
                <CardTitle className="text-base font-bold tracking-wide uppercase">
                  {market.name}
                </CardTitle>
                <p className="text-xs text-muted-foreground">Main Market</p>
              </div>
            </div>
          </CardHeader>
        )}

        <CardContent className="flex min-h-56 flex-col items-center justify-center space-y-3 p-6 text-center">
          <div
            className={cn(
              "rounded-full p-3.5",
              isHoliday
                ? "bg-amber-500/10 text-amber-600"
                : "bg-muted text-muted-foreground",
            )}
          >
            <Icon className="size-7" />
          </div>

          <div className="space-y-1">
            <h3 className="text-sm font-bold text-foreground">
              {resolvedTitle}
            </h3>
            {resolvedDesc && (
              <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                {resolvedDesc}
              </p>
            )}
          </div>

          {statusInfo && (
            <div className="flex w-full max-w-xs items-center justify-center gap-4 rounded-lg border border-border/40 bg-muted/40 p-3 font-mono text-xs">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <IconClock className="size-3.5" />
                <span>
                  Timings: {statusInfo.formattedOpenTime} -{" "}
                  {statusInfo.formattedCloseTime}
                </span>
              </div>
            </div>
          )}

          <div className="flex w-full max-w-xs justify-center pt-2">
            <Link
              href={backHref}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "border border-border",
              )}
            >
              <IconArrowLeft className="size-4" />
              <span>{backLabel}</span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
