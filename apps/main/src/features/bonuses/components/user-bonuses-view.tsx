"use client";

import { IconGift } from "@tabler/icons-react";
import type { BonusItem } from "@repo/bonuses/types";
import { BonusCard } from "./bonus-card";

export function UserBonusesView({ bonuses }: { bonuses: BonusItem[] }) {
  return (
    <div className="mb-5 w-full">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-base font-bold text-foreground">
            Offers &amp; Bonuses
          </h1>
        </div>
      </div>

      <div className="mt-3">
        {bonuses.length === 0 ? (
          <div className="space-y-3 rounded-2xl border border-dashed border-border/80 bg-card p-12 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <IconGift className="size-6" />
            </div>
            <h3 className="font-heading text-sm font-bold text-foreground">
              No Active Offers Right Now
            </h3>
            <p className="mx-auto max-w-xs text-xs text-muted-foreground">
              Check back soon! We regularly launch special festive deposit
              boosts, bet bonuses, and referral perks.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5">
            {bonuses.map((bonus) => (
              <BonusCard
                key={bonus.id}
                bonus={bonus}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
