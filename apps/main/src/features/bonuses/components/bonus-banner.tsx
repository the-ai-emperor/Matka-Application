"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconArrowRight, IconGift, IconX } from "@tabler/icons-react";
import type { BonusItem } from "@repo/bonuses/types";

const IN_NUM_FMT = new Intl.NumberFormat("en-IN");

function normalizeShowAtRoute(route: string): string {
  const trimmed = route.trim();
  if (trimmed === "/app") return "/";
  const withoutApp = trimmed.replace(/^\/app\//, "/");
  if (withoutApp === "/profile/referrals") return "/referrals";
  if (withoutApp.startsWith("/more/")) {
    return withoutApp.replace(/^\/more/, "");
  }
  return withoutApp;
}

export function BonusBanner({
  bonuses = [],
}: {
  bonuses?: BonusItem[];
}) {
  const pathname = usePathname();
  const [dismissedIds, setDismissedIds] = React.useState<string[]>([]);

  if (pathname === "/bonuses") {
    return null;
  }

  const matchingBonus = bonuses.find(
    (b) =>
      b.isActive &&
      Array.isArray(b.showAt) &&
      !dismissedIds.includes(b.id) &&
      b.showAt.some((route) => normalizeShowAtRoute(route) === pathname),
  );

  if (!matchingBonus) {
    return null;
  }

  const handleDismiss = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDismissedIds((prev) => [...prev, matchingBonus.id]);
  };

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-primary/30 bg-linear-to-r from-primary/15 via-primary/5 to-purple-500/10 p-3 shadow-xs transition-all sm:p-3.5">
      <button
        type="button"
        onClick={handleDismiss}
        className="absolute top-2.5 right-2.5 z-10 cursor-pointer rounded-lg p-1 text-muted-foreground/70 transition-all hover:bg-background/40 hover:text-foreground active:scale-95"
        aria-label="Dismiss banner"
        title="Dismiss banner"
      >
        <IconX className="size-4" />
      </button>

      <div className="flex items-start gap-2.5 sm:gap-3">
        <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/20 text-primary shadow-2xs sm:size-9">
          <IconGift className="size-4.5 animate-pulse sm:size-5" />
        </div>

        <div className="min-w-0 flex-1 space-y-1.5 pr-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-xs leading-snug font-extrabold break-words text-foreground sm:text-sm">
              {matchingBonus.name}
            </span>
            {matchingBonus.bonusAmountRupees > 0 && (
              <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-500 sm:text-[11px]">
                +₹{IN_NUM_FMT.format(matchingBonus.bonusAmountRupees)}
              </span>
            )}
          </div>

          <p className="text-[11px] leading-relaxed break-words whitespace-pre-line text-muted-foreground sm:text-xs">
            {matchingBonus.about ||
              "Exciting rewards available. Check eligibility and claim!"}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Link
              href="/bonuses"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-2xs transition-all hover:bg-primary/90 active:scale-95"
            >
              <span>View Offer</span>
              <IconArrowRight className="size-3.5" />
            </Link>

            {matchingBonus.minTriggerAmountRupees > 0 && (
              <span className="rounded-md border border-border/40 bg-background/50 px-2 py-0.5 font-mono text-[10px] text-muted-foreground sm:text-[11px]">
                Min: ₹{IN_NUM_FMT.format(matchingBonus.minTriggerAmountRupees)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

