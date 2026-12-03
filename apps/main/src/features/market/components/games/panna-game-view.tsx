"use client";

import * as React from "react";
import type { Market } from "@repo/markets/types";
import {
  ALL_DOUBLE_PANNAS,
  ALL_SINGLE_PANNAS,
  ALL_TRIPLE_PANNAS,
  PANNA_TABS,
  getPannasByAnk,
  type BetSession,
  type EffectiveGameRateResult,
  type PannaTab,
  type SessionAvailability,
} from "@repo/markets/utils";
import { cn } from "@repo/ui/lib/utils";
import { GameActionBar } from "../shared/game-action-bar";
import { GameAmountChips, type ChipMode } from "../shared/game-amount-chips";
import { MarketGameHeader } from "../shared/game-header";
import { GameQuickFilters } from "../shared/game-quick-filters";
import { GameSessionPicker } from "../shared/game-session-picker";
import { GameSuccessDialog } from "../shared/game-success-dialog";
import { InlineBidCell } from "../shared/number-matrix-cell";
import { usePlaceMarketBets } from "../../hooks/use-place-market-bets";

export type PannaGameKind = "single_panna" | "double_panna" | "triple_panna";

const PANNA_GAME_CONFIG: Record<
  PannaGameKind,
  { name: string; pannas: readonly string[] }
> = {
  single_panna: {
    name: "Single Panna",
    pannas: ALL_SINGLE_PANNAS,
  },
  double_panna: {
    name: "Double Panna",
    pannas: ALL_DOUBLE_PANNAS,
  },
  triple_panna: {
    name: "Triple Panna",
    pannas: ALL_TRIPLE_PANNAS,
  },
};

export interface PannaGameViewProps {
  gameKind: PannaGameKind;
  market: Market;
  rateInfo: EffectiveGameRateResult;
  availability: SessionAvailability;
  defaultBidRupees: number;
  minBidRupees: number;
}

export function PannaGameView({
  gameKind,
  market,
  rateInfo,
  availability,
  defaultBidRupees,
  minBidRupees,
}: PannaGameViewProps) {
  const config = PANNA_GAME_CONFIG[gameKind];
  const [selectedSession, setSelectedSession] = React.useState<BetSession>(
    availability.defaultSession,
  );
  const [activeTab, setActiveTab] = React.useState<PannaTab>("ALL");
  const [selectedAmount, setSelectedAmount] =
    React.useState<number>(defaultBidRupees);
  const [chipMode, setChipMode] = React.useState<ChipMode>("add");
  const [pannaAmounts, setPannaAmounts] = React.useState<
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
      setPannaAmounts({});
    }
  };

  const visiblePannas = React.useMemo(
    () => getPannasByAnk(config.pannas, activeTab),
    [config.pannas, activeTab],
  );

  const handleUpdateAmount = (panna: string, nextAmount: number) => {
    setPannaAmounts((prev) => {
      const next = { ...prev };
      if (nextAmount > 0) {
        next[panna] = nextAmount;
      } else {
        delete next[panna];
      }
      return next;
    });
  };

  const applyBatch = (predicate: (panna: string) => boolean) => {
    setPannaAmounts((prev) => {
      const next = { ...prev };
      for (const panna of visiblePannas) {
        if (predicate(panna)) {
          const cur = next[panna] || 0;
          const val =
            chipMode === "add"
              ? cur + selectedAmount
              : Math.max(0, cur - selectedAmount);
          if (val > 0) next[panna] = val;
          else delete next[panna];
        }
      }
      return next;
    });
  };

  const clearTab = () => {
    if (activeTab === "ALL") {
      setPannaAmounts({});
      return;
    }
    setPannaAmounts((prev) => {
      const next = { ...prev };
      for (const panna of visiblePannas) {
        delete next[panna];
      }
      return next;
    });
  };

  const activeBets = Object.entries(pannaAmounts).filter(([, amt]) => amt > 0);
  const totalStakeRupees = activeBets.reduce((sum, [, amt]) => sum + amt, 0);
  const hasInvalidMinBid = activeBets.some(([, amt]) => amt < minBidRupees);

  const handleSubmit = async () => {
    if (activeBets.length === 0 || hasInvalidMinBid || isSessionBlocked) return;
    const res = await submitBets({
      marketId: market.id,
      gameType: gameKind,
      session: effectiveSession,
      bets: activeBets.map(([panna, amount]) => ({
        primaryOption: panna,
        amount,
      })),
    });
    if (!res) return;
    setSuccessSummary({
      bids: res.betCount,
      amount: res.totalAmount,
      session: effectiveSession,
    });
    setPannaAmounts({});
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
        onSelectOdd={() => applyBatch((p) => Number(p) % 2 !== 0)}
        onSelectEven={() => applyBatch((p) => Number(p) % 2 === 0)}
        onSelectAll={() => applyBatch(() => true)}
        onClear={clearTab}
        disabled={isSessionBlocked}
      />

      <div className="space-y-2 rounded-xl border border-border/70 bg-card p-3 shadow-xs">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl bg-card/60 p-1">
          {PANNA_TABS.map((tab) => {
            const isSelected = activeTab === tab;
            const tabPannas = getPannasByAnk(config.pannas, tab);
            let betCountInTab = 0;
            for (const p of tabPannas) {
              if ((pannaAmounts[p] || 0) > 0) betCountInTab++;
            }

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "shrink-0 cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition-all select-none",
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "border-border bg-transparent text-foreground hover:bg-primary/10 hover:text-primary",
                )}
              >
                {tab === "ALL" ? "All" : `Ank ${tab}`}
                {betCountInTab > 0 && (
                  <span
                    className={cn(
                      "ml-1 rounded-full px-1 text-[9px]",
                      isSelected
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-emerald-500/20 text-emerald-500",
                    )}
                  >
                    {betCountInTab}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-3 md:grid-cols-4">
          {visiblePannas.map((panna) => (
            <InlineBidCell
              key={panna}
              label={panna}
              amount={pannaAmounts[panna] || 0}
              selectedAmount={selectedAmount}
              mode={chipMode}
              disabled={isSessionBlocked}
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
          setPannaAmounts({});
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
        gameName={config.name}
        sessionLabel={successSummary?.session === "close" ? "Close" : "Open"}
        submittedBids={successSummary?.bids ?? 0}
        submittedAmount={successSummary?.amount ?? 0}
      />
    </div>
  );
}
