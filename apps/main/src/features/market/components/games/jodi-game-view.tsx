"use client";

import * as React from "react";
import type { Market } from "@repo/markets/types";
import {
  JODI_BRACKETS,
  JODI_DOUBLETS,
  getJodisByBracket,
  type EffectiveGameRateResult,
  type JodiBracket,
} from "@repo/markets/utils";
import { cn } from "@repo/ui/lib/utils";
import { GameActionBar } from "../shared/game-action-bar";
import { GameAmountChips, type ChipMode } from "../shared/game-amount-chips";
import { MarketGameHeader } from "../shared/game-header";
import { GameQuickFilters } from "../shared/game-quick-filters";
import { GameSuccessDialog } from "../shared/game-success-dialog";
import { InlineBidCell } from "../shared/number-matrix-cell";
import { usePlaceMarketBets } from "../../hooks/use-place-market-bets";

export interface JodiGameViewProps {
  market: Market;
  rateInfo: EffectiveGameRateResult;
  defaultBidRupees: number;
  minBidRupees: number;
}

export function JodiGameView({
  market,
  rateInfo,
  defaultBidRupees,
  minBidRupees,
}: JodiGameViewProps) {
  const [activeBracket, setActiveBracket] = React.useState<JodiBracket>("ALL");
  const [selectedAmount, setSelectedAmount] =
    React.useState<number>(defaultBidRupees);
  const [chipMode, setChipMode] = React.useState<ChipMode>("add");
  const [jodiAmounts, setJodiAmounts] = React.useState<Record<string, number>>(
    {},
  );
  const [successSummary, setSuccessSummary] = React.useState<{
    bids: number;
    amount: number;
  } | null>(null);
  const { submitBets, isSubmitting, errorMessage, clearError } =
    usePlaceMarketBets();

  const visibleJodis = React.useMemo(
    () => getJodisByBracket(activeBracket),
    [activeBracket],
  );

  const handleUpdateAmount = (digit: string, nextAmount: number) => {
    setJodiAmounts((prev) => {
      const next = { ...prev };
      if (nextAmount > 0) {
        next[digit] = nextAmount;
      } else {
        delete next[digit];
      }
      return next;
    });
  };

  const applyBatch = (predicate: (jodi: string) => boolean) => {
    setJodiAmounts((prev) => {
      const next = { ...prev };
      for (const jodi of visibleJodis) {
        if (predicate(jodi)) {
          const cur = next[jodi] || 0;
          const val =
            chipMode === "add"
              ? cur + selectedAmount
              : Math.max(0, cur - selectedAmount);
          if (val > 0) next[jodi] = val;
          else delete next[jodi];
        }
      }
      return next;
    });
  };

  const clearBracket = () => {
    if (activeBracket === "ALL") {
      setJodiAmounts({});
      return;
    }
    setJodiAmounts((prev) => {
      const next = { ...prev };
      for (const jodi of visibleJodis) {
        delete next[jodi];
      }
      return next;
    });
  };

  const activeBets = Object.entries(jodiAmounts).filter(([, amt]) => amt > 0);
  const totalStakeRupees = activeBets.reduce((sum, [, amt]) => sum + amt, 0);
  const hasInvalidMinBid = activeBets.some(([, amt]) => amt < minBidRupees);

  const handleSubmit = async () => {
    if (activeBets.length === 0 || hasInvalidMinBid) return;
    const res = await submitBets({
      marketId: market.id,
      gameType: "jodi",
      session: null,
      bets: activeBets.map(([jodi, amount]) => ({
        primaryOption: jodi,
        amount,
      })),
    });
    if (!res) return;
    setSuccessSummary({ bids: res.betCount, amount: res.totalAmount });
    setJodiAmounts({});
  };

  return (
    <div className="space-y-3 pb-44">
      <MarketGameHeader
        market={market}
        rateDisplay={rateInfo.rateDisplay}
      />

      <GameAmountChips
        selectedAmount={selectedAmount}
        onSelectAmount={setSelectedAmount}
        mode={chipMode}
        onSelectMode={setChipMode}
      />

      <GameQuickFilters
        onSelectOdd={() => applyBatch((j) => Number(j) % 2 !== 0)}
        onSelectEven={() => applyBatch((j) => Number(j) % 2 === 0)}
        onSelectDoublets={() => applyBatch((j) => JODI_DOUBLETS.has(j))}
        onSelectAll={() => applyBatch(() => true)}
        onClear={clearBracket}
      />

      <div className="space-y-2 rounded-xl border border-border/70 bg-card p-3 shadow-xs">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl bg-card/60 p-1">
          {JODI_BRACKETS.map((bracket) => {
            const isSelected = activeBracket === bracket;
            const digitsInBracket = getJodisByBracket(bracket);
            let betCountInBracket = 0;
            for (const d of digitsInBracket) {
              if ((jodiAmounts[d] || 0) > 0) betCountInBracket++;
            }

            return (
              <button
                key={bracket}
                type="button"
                onClick={() => setActiveBracket(bracket)}
                className={cn(
                  "shrink-0 cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition-all select-none",
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "border-border bg-transparent text-foreground hover:bg-primary/10 hover:text-primary",
                )}
              >
                {bracket === "ALL" ? "All" : bracket}
                {betCountInBracket > 0 && (
                  <span
                    className={cn(
                      "ml-1 rounded-full px-1 text-[9px]",
                      isSelected
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-emerald-500/20 text-emerald-500",
                    )}
                  >
                    {betCountInBracket}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-3 md:grid-cols-4">
          {visibleJodis.map((jodi) => (
            <InlineBidCell
              key={jodi}
              label={jodi}
              amount={jodiAmounts[jodi] || 0}
              selectedAmount={selectedAmount}
              mode={chipMode}
              onUpdateAmount={handleUpdateAmount}
            />
          ))}
        </div>
      </div>

      <GameActionBar
        totalStakeRupees={totalStakeRupees}
        betCount={activeBets.length}
        minBidRupees={minBidRupees}
        hasInvalidMinBid={hasInvalidMinBid}
        onClear={() => {
          clearError();
          setJodiAmounts({});
        }}
        onSubmit={() => void handleSubmit()}
        isSubmitting={isSubmitting}
        errorMessage={errorMessage}
      />

      <GameSuccessDialog
        open={successSummary !== null}
        onOpenChange={(open) => {
          if (!open) setSuccessSummary(null);
        }}
        marketId={market.id}
        marketName={market.name}
        gameName="Jodi"
        submittedBids={successSummary?.bids ?? 0}
        submittedAmount={successSummary?.amount ?? 0}
      />
    </div>
  );
}
