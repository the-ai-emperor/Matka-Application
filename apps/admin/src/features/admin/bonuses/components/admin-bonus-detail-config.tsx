"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconCalendar,
  IconCheck,
  IconCopy,
  IconExternalLink,
  IconRoute,
} from "@tabler/icons-react";
import {
  BONUS_KIND_META,
  type BonusClaimItem,
  type BonusItem,
} from "@repo/bonuses/types";

const IN_NUM_FMT = new Intl.NumberFormat("en-IN");

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export function AdminBonusDetailConfig({
  bonus,
  claims,
}: {
  bonus: BonusItem;
  claims: BonusClaimItem[];
}) {
  const [copied, setCopied] = React.useState(false);
  const meta = BONUS_KIND_META[bonus.kind];

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(bonus.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const totalRupees = claims.reduce((acc, c) => acc + c.amountRupees, 0);
  const validFromFormatted = dateTimeFormatter.format(
    new Date(bonus.validFrom),
  );
  const validTillFormatted = bonus.validTill
    ? dateTimeFormatter.format(new Date(bonus.validTill))
    : "Ongoing (No Expiry Date)";

  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="flex flex-col justify-between rounded-xl border border-border/70 bg-card p-3">
          <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
            Total Reward Distributed
          </span>
          <span className="mt-1 font-mono text-lg font-bold text-emerald-500">
            ₹{IN_NUM_FMT.format(totalRupees)}
          </span>
        </div>
        <div className="flex flex-col justify-between rounded-xl border border-border/70 bg-card p-3">
          <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
            Total Claims Count
          </span>
          <span className="mt-1 font-mono text-lg font-bold text-foreground">
            {claims.length}
          </span>
        </div>
        <div className="flex flex-col justify-between rounded-xl border border-border/70 bg-card p-3">
          <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
            Reward Per Claim
          </span>
          <span className="mt-1 font-mono text-lg font-bold text-emerald-500">
            ₹{IN_NUM_FMT.format(bonus.bonusAmountRupees)}
          </span>
        </div>
      </div>

      <div className="space-y-3.5 rounded-xl border border-border/70 bg-card p-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-wide text-foreground uppercase">
              Configuration Details
            </span>
            <span
              className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${
                bonus.isActive
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                  : "border-border bg-muted text-muted-foreground"
              }`}
            >
              {bonus.isActive ? "Active" : "Inactive"}
            </span>
            {bonus.isFeatured && (
              <span className="rounded border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-400">
                Featured
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => void handleCopyId()}
            className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] text-muted-foreground hover:text-foreground"
            title="Click to copy full Campaign ID"
          >
            <span>ID: {bonus.id}</span>
            {copied ? (
              <IconCheck className="size-3 text-emerald-500" />
            ) : (
              <IconCopy className="size-3" />
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-0.5">
            <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
              Bonus Type
            </span>
            <p className="font-medium text-foreground">{meta.label}</p>
          </div>

          <div className="space-y-0.5">
            <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
              Applicable Market
            </span>
            {bonus.marketId ? (
              <Link
                href={`/markets/detail?id=${encodeURIComponent(bonus.marketId)}`}
                className="inline-flex items-center gap-1 font-bold text-amber-400 hover:underline"
              >
                <span>{bonus.marketName || bonus.marketId}</span>
                <IconExternalLink className="size-3" />
              </Link>
            ) : (
              <p className="font-semibold text-muted-foreground">
                All Markets (General Offer)
              </p>
            )}
          </div>

          <div className="space-y-0.5">
            <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
              Bonus Amount
            </span>
            <p className="font-mono text-sm font-bold text-emerald-500">
              ₹{IN_NUM_FMT.format(bonus.bonusAmountRupees)}
            </p>
          </div>

          <div className="space-y-0.5">
            <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
              Qualifying Condition
            </span>
            {bonus.minTriggerAmountRupees > 0 ? (
              <p className="font-mono font-semibold text-foreground">
                Minimum Trigger: ₹
                {IN_NUM_FMT.format(bonus.minTriggerAmountRupees)}
              </p>
            ) : (
              <p className="font-medium text-foreground">
                No Minimum (Standard Trigger)
              </p>
            )}
          </div>

          <div className="space-y-0.5">
            <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
              Claim Limit
            </span>
            <p className="font-semibold text-foreground">
              {bonus.claimLimit
                ? `${bonus.claimLimit} claims per player`
                : "Unlimited claims per player"}
            </p>
          </div>

          <div className="space-y-0.5">
            <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
              Validity Window
            </span>
            <p className="flex items-center gap-1 font-mono text-[11px] text-foreground">
              <IconCalendar className="size-3 shrink-0 text-muted-foreground" />
              <span>{validFromFormatted}</span>
            </p>
            <p className="font-mono text-[11px] text-muted-foreground">
              Till: {validTillFormatted}
            </p>
          </div>

          <div className="space-y-0.5">
            <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
              Pages
            </span>
            {bonus.showAt && bonus.showAt.length > 0 ? (
              <div className="flex flex-wrap gap-1 pt-0.5">
                {bonus.showAt.map((route) => (
                  <span
                    key={route}
                    className="inline-flex items-center gap-1 rounded border border-border/60 bg-muted/80 px-1.5 py-0.5 font-mono text-[10px] text-foreground"
                  >
                    <IconRoute className="size-2.5" />
                    {route}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-muted-foreground">
                Not shown as banner on routes
              </p>
            )}
          </div>

          {bonus.about && (
            <div className="space-y-1 pt-1 sm:col-span-2 lg:col-span-3">
              <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
                About / Description
              </span>
              <p className="rounded-lg border border-border/50 bg-muted/40 p-2.5 text-xs leading-relaxed break-words whitespace-pre-line text-muted-foreground">
                {bonus.about}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
