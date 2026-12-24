"use client";

import * as React from "react";
import Link from "next/link";
import { IconArrowRight, IconGift } from "@tabler/icons-react";
import type { BonusItem } from "@repo/bonuses/types";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";

const OFFERS_POPUP_STORAGE_KEY = "rk_home_offers_popup_seen";
const IN_NUM_FMT = new Intl.NumberFormat("en-IN");

let memorySeenKey: string | null = null;
const seenListeners = new Set<() => void>();

function subscribeSeen(listener: () => void) {
  seenListeners.add(listener);
  return () => {
    seenListeners.delete(listener);
  };
}

function getStorageKey(userId: string): string {
  return `${OFFERS_POPUP_STORAGE_KEY}:${userId}`;
}

function getSeenSnapshot(userId: string): boolean {
  const key = getStorageKey(userId);
  if (memorySeenKey === key) return true;
  try {
    return window.sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function getSeenServerSnapshot(): boolean {
  return true;
}

function markOffersPopupSeen(userId: string): void {
  const key = getStorageKey(userId);
  memorySeenKey = key;
  try {
    window.sessionStorage.setItem(key, "1");
  } catch {
    // Ignore storage access errors (e.g. restricted browsing contexts).
  }
  for (const listener of seenListeners) {
    listener();
  }
}

export function resetHomeOffersPopupSeen(userId?: string): void {
  if (userId) {
    const key = getStorageKey(userId);
    if (memorySeenKey === key) memorySeenKey = null;
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      // Ignore storage access errors.
    }
  } else {
    memorySeenKey = null;
    try {
      const toRemove: string[] = [];
      for (let i = 0; i < window.sessionStorage.length; i += 1) {
        const k = window.sessionStorage.key(i);
        if (k && k.startsWith(OFFERS_POPUP_STORAGE_KEY)) {
          toRemove.push(k);
        }
      }
      for (const k of toRemove) {
        window.sessionStorage.removeItem(k);
      }
    } catch {
      // Ignore storage access errors.
    }
  }
  for (const listener of seenListeners) {
    listener();
  }
}

function getSimpleCondition(bonus: BonusItem): string {
  const minAmt =
    bonus.minTriggerAmountRupees > 0
      ? `₹${IN_NUM_FMT.format(bonus.minTriggerAmountRupees)}`
      : null;

  switch (bonus.kind) {
    case "welcome":
      return "Complete your signup to get this bonus.";
    case "referral":
      return "Invite a friend who completes their first deposit.";
    case "referred":
      return "Sign up with a referral code and make your first deposit.";
    case "first_deposit":
      return minAmt
        ? `Make your first deposit of ${minAmt}+.`
        : "Make your first deposit to earn this bonus.";
    case "min_deposit_amount":
      return minAmt
        ? `Deposit ${minAmt} or more to earn.`
        : "Make a qualifying deposit to earn.";
    case "first_bet":
      return bonus.marketName
        ? `Place your first bet in ${bonus.marketName}.`
        : "Place your first bet to earn this bonus.";
    case "min_bet_amount":
      if (minAmt && bonus.marketName) {
        return `Bet ${minAmt}+ in ${bonus.marketName}.`;
      }
      if (minAmt) {
        return `Bet ${minAmt} or more to earn.`;
      }
      if (bonus.marketName) {
        return `Place a bet in ${bonus.marketName}.`;
      }
      return "Place a qualifying bet to earn.";
    default:
      return "Complete the offer requirement to earn.";
  }
}

function getBonusPopupAction(bonus: BonusItem): {
  label: string;
  href: string;
} {
  switch (bonus.kind) {
    case "first_bet":
    case "min_bet_amount":
      if (bonus.marketId) {
        return {
          label: "Bet Now",
          href: `/market?id=${encodeURIComponent(bonus.marketId)}`,
        };
      }
      return { label: "Play Now", href: "/" };
    case "first_deposit":
    case "min_deposit_amount":
      return { label: "Deposit Now", href: "/funds" };
    case "referral":
    case "referred":
      return { label: "Refer & Earn", href: "/referrals" };
    default:
      return { label: "View Offer", href: `/bonuses#${bonus.id}` };
  }
}

export interface HomeOffersPopupProps {
  bonuses: BonusItem[];
  userId: string;
}

export function HomeOffersPopup({ bonuses, userId }: HomeOffersPopupProps) {
  const featuredBonuses = React.useMemo(
    () => bonuses.filter((b) => b.isActive && b.isFeatured),
    [bonuses],
  );

  const getSnapshot = React.useCallback(
    () => getSeenSnapshot(userId),
    [userId],
  );

  const hasSeen = React.useSyncExternalStore(
    subscribeSeen,
    getSnapshot,
    getSeenServerSnapshot,
  );

  const isOpen = featuredBonuses.length > 0 && !hasSeen;

  const handleDismiss = React.useCallback(() => {
    markOffersPopupSeen(userId);
  }, [userId]);

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        markOffersPopupSeen(userId);
      }
    },
    [userId],
  );

  if (featuredBonuses.length === 0) {
    return null;
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={handleOpenChange}
    >
      <DialogContent className="max-w-md gap-3 p-4 sm:p-5">
        <DialogHeader className="gap-1 pr-6">
          <div className="flex items-center gap-2">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/15 text-primary">
              <IconGift className="size-4.5" />
            </div>
            <DialogTitle className="font-heading text-base font-bold text-foreground">
              Featured Offers
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="max-h-[55vh] space-y-2.5 overflow-y-auto pr-1">
          {featuredBonuses.map((bonus) => {
            const action = getBonusPopupAction(bonus);
            const condition = getSimpleCondition(bonus);

            return (
              <div
                key={bonus.id}
                className="rounded-xl border border-border/80 bg-card/80 p-3 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0 flex-1 space-y-1">
                    <Link
                      href={`/bonuses#${encodeURIComponent(bonus.id)}`}
                      onClick={handleDismiss}
                      className="block font-heading text-sm leading-snug font-bold text-foreground transition-colors hover:text-primary hover:underline"
                    >
                      {bonus.name}
                    </Link>
                    <p className="text-[11px] leading-snug text-muted-foreground">
                      {condition}
                    </p>
                  </div>

                  {bonus.bonusAmountRupees > 0 && (
                    <div className="shrink-0 text-right">
                      <span className="inline-flex rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-extrabold text-emerald-500">
                        +₹{IN_NUM_FMT.format(bonus.bonusAmountRupees)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-2.5 flex items-center justify-end">
                  <Button
                    size="xs"
                    nativeButton={false}
                    render={
                      <Link
                        href={action.href}
                        onClick={handleDismiss}
                      />
                    }
                    className="gap-1"
                  >
                    <span>{action.label}</span>
                    <IconArrowRight className="size-3" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
