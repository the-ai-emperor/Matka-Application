"use client";

import * as React from "react";
import type { Market } from "@repo/markets/types";
import {
  ALL_ANKS,
  EVEN_ANKS,
  ODD_ANKS,
  type BetSession,
  type EffectiveGameRateResult,
  type SessionAvailability,
} from "@repo/markets/utils";
import { GameActionBar } from "../shared/game-action-bar";
import { GameAmountChips, type ChipMode } from "../shared/game-amount-chips";
import { MarketGameHeader } from "../shared/game-header";
import { GameQuickFilters } from "../shared/game-quick-filters";
import { GameSessionPicker } from "../shared/game-session-picker";
import { GameSuccessDialog } from "../shared/game-success-dialog";
import { InlineBidCell } from "../shared/number-matrix-cell";
import { usePlaceMarketBets } from "../../hooks/use-place-market-bets";

export interface SingleAnkGameViewProps {
  market: Market;
  rateInfo: EffectiveGameRateResult;
  availability: SessionAvailability;
  defaultBidRupees: number;
  minBidRupees: number;
}

export function SingleAnkGameView({
  market,
  rateInfo,
  availability,
  defaultBidRupees,
  minBidRupees,
}: SingleAnkGameViewProps) {
  const [selectedSession, setSelectedSession] = React.useState<BetSession>(
    availability.defaultSession,
  );
  const [selectedAmount, setSelectedAmount] =
    React.useState<number>(defaultBidRupees);
  const [chipMode, setChipMode] = React.useState<ChipMode>("add");
  const [digitAmounts, setDigitAmounts] = React.useState<
    Record<string, number>
  >({});
  const [successSummary, setSuccessSummary] = React.useState<{
    bids: number;
    amount: number;
    session: BetSession;
  } | null>(null);
  const { submitBets, isSubmitting, errorMessage, clearError } =
    usePlaceMarketBets();

  const effectiveSession: BetSession =
    selectedSession === "open" &&
    !availability.isOpenAvailable &&
    availability.isCloseAvailable
      ? "close"
      : selectedSession;

  const isSessionBlocked =
    (effectiveSession === "open" && !availability.isOpenAvailable) ||
    (effectiveSession === "close" && !availability.isCloseAvailable);

  const handleSessionChange = (next: BetSession) => {
    if (next === "open" && !availability.isOpenAvailable) return;
    if (next === "close" && !availability.isCloseAvailable) return;
    if (next !== effectiveSession) {
      setSelectedSession(next);
      setDigitAmounts({});
    }
  };

  const handleUpdateAmount = (digit: string, nextAmount: number) => {
    setDigitAmounts((prev) => {
      const next = { ...prev };
      if (nextAmount > 0) {
        next[digit] = nextAmount;
      } else {
        delete next[digit];
      }
      return next;
    });
  };

  const applyBatch = (targets: readonly string[]) => {
    setDigitAmounts((prev) => {
      const next = { ...prev };
      for (const d of targets) {
        const cur = next[d] || 0;
        const val =
          chipMode === "add"
            ? cur + selectedAmount
            : Math.max(0, cur - selectedAmount);
        if (val > 0) next[d] = val;
        else delete next[d];
      }
      return next;
    });
  };

  const activeBets = Object.entries(digitAmounts).filter(([, amt]) => amt > 0);
  const totalStakeRupees = activeBets.reduce((sum, [, amt]) => sum + amt, 0);
  const hasInvalidMinBid = activeBets.some(([, amt]) => amt < minBidRupees);

  const handleSubmit = async () => {
    if (activeBets.length === 0 || hasInvalidMinBid || isSessionBlocked) return;
    const res = await submitBets({
      marketId: market.id,
      gameType: "single_ank",
      session: effectiveSession,
      bets: activeBets.map(([digit, amount]) => ({
        primaryOption: digit,
        amount,
      })),
    });
    if (!res) return;
    setSuccessSummary({
      bids: res.betCount,
      amount: res.totalAmount,
      session: effectiveSession,
    });
    setDigitAmounts({});
  };

  return (
    <div className="space-y-3 pb-44">
      <MarketGameHeader
        market={market}
        rateDisplay={rateInfo.rateDisplay}
      />

      <GameSessionPicker
        session={effectiveSession}
        onChange={handleSessionChange}
        availability={availability}
      />

      <GameAmountChips
        selectedAmount={selectedAmount}
        onSelectAmount={setSelectedAmount}
        mode={chipMode}
        onSelectMode={setChipMode}
        disabled={isSessionBlocked}
      />

      <GameQuickFilters
        onSelectOdd={() => applyBatch(ODD_ANKS)}
        onSelectEven={() => applyBatch(EVEN_ANKS)}
        onSelectAll={() => applyBatch(ALL_ANKS)}
        disabled={isSessionBlocked}
      />

      <div className="space-y-2 rounded-xl border border-border/70 bg-card p-3 shadow-xs">
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-2">
            {EVEN_ANKS.map((digit) => (
              <InlineBidCell
                key={digit}
                label={digit}
                amount={digitAmounts[digit] || 0}
                selectedAmount={selectedAmount}
                mode={chipMode}
                disabled={isSessionBlocked}
                onUpdateAmount={handleUpdateAmount}
              />
            ))}
          </div>

          <div className="space-y-2">
            {ODD_ANKS.map((digit) => (
              <InlineBidCell
                key={digit}
                label={digit}
                amount={digitAmounts[digit] || 0}
                selectedAmount={selectedAmount}
                mode={chipMode}
                disabled={isSessionBlocked}
                onUpdateAmount={handleUpdateAmount}
              />
            ))}
          </div>
        </div>
      </div>

      <GameActionBar
        totalStakeRupees={totalStakeRupees}
        betCount={activeBets.length}
        minBidRupees={minBidRupees}
        hasInvalidMinBid={hasInvalidMinBid}
        onClear={() => {
          clearError();
          setDigitAmounts({});
        }}
        onSubmit={() => void handleSubmit()}
        disabled={isSessionBlocked}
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
        gameName="Single Ank"
        sessionLabel={successSummary?.session === "close" ? "Close" : "Open"}
        submittedBids={successSummary?.bids ?? 0}
        submittedAmount={successSummary?.amount ?? 0}
      />
    </div>
  );
}
