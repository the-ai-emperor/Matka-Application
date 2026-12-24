"use client";

import Link from "next/link";
import { IconArrowLeft } from "@tabler/icons-react";
import type { Market } from "@repo/markets/types";
import { buttonVariants } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";

export interface MarketGameHeaderProps {
  market: Market;
  rateDisplay?: string;
}

export function MarketGameHeader({
  market,
  rateDisplay,
}: MarketGameHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 py-1 select-none">
      <div className="flex min-w-0 items-center gap-2.5">
        <Link
          href={`/market?id=${encodeURIComponent(market.id)}`}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "shrink-0 border border-border",
          )}
        >
          <IconArrowLeft className="size-4" />
          <span>Back</span>
        </Link>

        <h2 className="truncate text-left text-sm font-extrabold tracking-wide text-foreground uppercase sm:text-base">
          {market.name}
        </h2>
      </div>

      {rateDisplay && (
        <span className="shrink-0 rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary shadow-2xs">
          Rate: {rateDisplay}
        </span>
      )}
    </div>
  );
}
