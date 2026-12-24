"use client";

import Link from "next/link";
import { IconArrowRight, IconCalendar } from "@tabler/icons-react";
import { BonusKindBadge } from "@repo/bonuses/components/bonus-kind-badge";
import type { BonusItem, BonusKind } from "@repo/bonuses/types";

const IN_NUM_FMT = new Intl.NumberFormat("en-IN");

function getBonusAction(kind: BonusKind): { label: string; href: string } {
  switch (kind) {
    case "first_deposit":
    case "min_deposit_amount":
      return { label: "Deposit Now", href: "/funds" };
    case "first_bet":
    case "min_bet_amount":
      return { label: "Play & Bet", href: "/" };
    case "referral":
    case "referred":
      return { label: "Refer & Earn", href: "/referrals" };
    default:
      return { label: "Explore Games", href: "/" };
  }
}

export function BonusCard({ bonus }: { bonus: BonusItem }) {
  const action = getBonusAction(bonus.kind);
  const formattedTill = bonus.validTill
    ? new Date(bonus.validTill).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Ongoing";

  return (
    <div
      id={bonus.id}
      className="relative flex scroll-mt-20 flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card p-4 shadow-xs transition-all target:border-primary target:ring-2 target:ring-primary/30 hover:border-primary/40 hover:shadow-md"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <BonusKindBadge kind={bonus.kind} />
            <h3 className="mt-1 font-heading text-base font-bold text-foreground">
              {bonus.name}
            </h3>
            {bonus.marketName && (
              <span className="inline-block rounded border border-amber-500/20 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-500">
                {bonus.marketName}
              </span>
            )}
          </div>
          <div className="shrink-0 text-right">
            <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
              Reward
            </span>
            <span className="font-mono text-lg font-extrabold text-emerald-500">
              ₹{IN_NUM_FMT.format(bonus.bonusAmountRupees)}
            </span>
          </div>
        </div>

        {bonus.about && (
          <p className="text-xs leading-relaxed break-words whitespace-pre-line text-muted-foreground">
            {bonus.about}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-muted-foreground">
          {bonus.minTriggerAmountRupees > 0 && (
            <span className="inline-flex items-center gap-1 rounded-md bg-muted/60 px-2 py-0.5 font-mono font-medium text-foreground">
              Min Qualifying: ₹{IN_NUM_FMT.format(bonus.minTriggerAmountRupees)}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <IconCalendar className="size-3 text-muted-foreground/70" />
            <span>Valid till {formattedTill}</span>
          </span>
          {bonus.claimLimit && (
            <span className="font-medium text-muted-foreground/90">
              • Limit: {bonus.claimLimit}x per user
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
        <span className="text-[10px] font-medium text-muted-foreground">
          Automatically credited upon qualification
        </span>
        <Link
          href={action.href}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-2xs transition-colors hover:bg-primary/90"
        >
          <span>{action.label}</span>
          <IconArrowRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
