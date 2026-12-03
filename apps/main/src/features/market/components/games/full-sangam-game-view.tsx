"use client";

import * as React from "react";
import { IconPlus, IconReceipt, IconTrash } from "@tabler/icons-react";
import type { Market } from "@repo/markets/types";
import {
  ALL_220_PANNAS,
  BET_AMOUNT_PRESETS,
  PANNA_TABS,
  formatIndianNumber,
  getPannaAnk,
  getPannasByAnk,
  type EffectiveGameRateResult,
  type PannaTab,
} from "@repo/markets/utils";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";
import { GameActionBar } from "../shared/game-action-bar";
import { MarketGameHeader } from "../shared/game-header";
import { GameSuccessDialog } from "../shared/game-success-dialog";
import { usePlaceMarketBets } from "../../hooks/use-place-market-bets";

type SangamSide = "open" | "close";

interface QueuedFullSangamBet {
  id: string;
  openPanna: string;
  closePanna: string;
  amount: number;
}

export interface FullSangamGameViewProps {
  market: Market;
  rateInfo: EffectiveGameRateResult;
  defaultBidRupees: number;
  minBidRupees: number;
}

export function FullSangamGameView({
  market,
  rateInfo,
  defaultBidRupees,
  minBidRupees,
}: FullSangamGameViewProps) {
  const [activeSide, setActiveSide] = React.useState<SangamSide>("open");
  const [activeTab, setActiveTab] = React.useState<PannaTab>("1");
  const [openPanna, setOpenPanna] = React.useState<string | null>(null);
  const [closePanna, setClosePanna] = React.useState<string | null>(null);
  const [selectedAmount, setSelectedAmount] =
    React.useState<number>(defaultBidRupees);
  const [items, setItems] = React.useState<QueuedFullSangamBet[]>([]);
  const [successSummary, setSuccessSummary] = React.useState<{
    bids: number;
    amount: number;
  } | null>(null);
  const { submitBets, isSubmitting, errorMessage, clearError } =
    usePlaceMarketBets();

  const displayedPannas = React.useMemo(
    () => getPannasByAnk(ALL_220_PANNAS, activeTab),
    [activeTab],
  );

  const handleSelectPanna = (panna: string) => {
    if (activeSide === "open") {
      setOpenPanna(panna);
      setActiveSide("close");
    } else {
      setClosePanna(panna);
    }
  };

  const canAdd = Boolean(openPanna && closePanna && selectedAmount > 0);

  const handleAddSangam = () => {
    if (!openPanna || !closePanna || selectedAmount <= 0) return;
    setItems((prev) => {
      const idx = prev.findIndex(
        (b) => b.openPanna === openPanna && b.closePanna === closePanna,
      );
      if (idx >= 0) {
        return prev.map((b, i) =>
          i === idx ? { ...b, amount: selectedAmount } : b,
        );
      }
      return [
        ...prev,
        {
          id: `${openPanna}-${closePanna}`,
          openPanna,
          closePanna,
          amount: selectedAmount,
        },
      ];
    });
    setOpenPanna(null);
    setClosePanna(null);
    setActiveSide("open");
  };

  const effectiveBids: QueuedFullSangamBet[] =
    items.length > 0
      ? items
      : openPanna && closePanna && selectedAmount > 0
        ? [
            {
              id: `${openPanna}-${closePanna}`,
              openPanna,
              closePanna,
              amount: selectedAmount,
            },
          ]
        : [];

  const totalStakeRupees = effectiveBids.reduce((sum, b) => sum + b.amount, 0);
  const hasInvalidMinBid = effectiveBids.some((b) => b.amount < minBidRupees);

  const handleClear = () => {
    clearError();
    setItems([]);
    setOpenPanna(null);
    setClosePanna(null);
    setActiveSide("open");
  };

  const handleSubmit = async () => {
    if (effectiveBids.length === 0 || hasInvalidMinBid) return;
    const res = await submitBets({
      marketId: market.id,
      gameType: "full_sangam",
      session: null,
      bets: effectiveBids.map((b) => ({
        primaryOption: b.openPanna,
        secondaryOption: b.closePanna,
        amount: b.amount,
      })),
    });
    if (!res) return;
    setSuccessSummary({
      bids: res.betCount,
      amount: res.totalAmount,
    });
    handleClear();
  };

  return (
    <div className="space-y-3 pb-44">
      <MarketGameHeader
        market={market}
        rateDisplay={rateInfo.rateDisplay}
      />

      {/* Side Picker */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setActiveSide("open")}
          className={cn(
            "relative flex cursor-pointer flex-col items-start justify-center rounded-xl border p-2.5 text-left transition-all select-none",
            activeSide === "open"
              ? "border-primary bg-primary text-primary-foreground shadow-xs"
              : "border-border bg-card text-foreground hover:bg-muted/50",
          )}
        >
          <span
            className={cn(
              "text-[11px] font-bold tracking-wider uppercase",
              activeSide === "open"
                ? "text-primary-foreground/80"
                : "text-muted-foreground",
            )}
          >
            Open Panna
          </span>
          <span
            className={cn(
              "mt-0.5 font-mono text-base leading-tight font-bold",
              activeSide === "open"
                ? "text-primary-foreground"
                : openPanna
                  ? "text-foreground"
                  : "text-muted-foreground/40",
            )}
          >
            {openPanna || "—"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSide("close")}
          className={cn(
            "relative flex cursor-pointer flex-col items-start justify-center rounded-xl border p-2.5 text-left transition-all select-none",
            activeSide === "close"
              ? "border-primary bg-primary text-primary-foreground shadow-xs"
              : "border-border bg-card text-foreground hover:bg-muted/50",
          )}
        >
          <span
            className={cn(
              "text-[11px] font-bold tracking-wider uppercase",
              activeSide === "close"
                ? "text-primary-foreground/80"
                : "text-muted-foreground",
            )}
          >
            Close Panna
          </span>
          <span
            className={cn(
              "mt-0.5 font-mono text-base leading-tight font-bold",
              activeSide === "close"
                ? "text-primary-foreground"
                : closePanna
                  ? "text-foreground"
                  : "text-muted-foreground/40",
            )}
          >
            {closePanna || "—"}
          </span>
        </button>
      </div>

      {/* Matrix */}
      <div className="space-y-2 rounded-xl border border-border/70 bg-card p-3 shadow-xs">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl bg-card/60 p-1">
          {PANNA_TABS.map((tab) => {
            const isSelected = activeTab === tab;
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
              </button>
            );
          })}
        </div>

        <div className="grid max-h-64 grid-cols-4 gap-1.5 overflow-y-auto pt-1 pr-0.5 sm:grid-cols-6">
          {displayedPannas.map((panna) => {
            const isOpen = openPanna === panna;
            const isClose = closePanna === panna;
            const isSelectedForActive =
              activeSide === "open" ? isOpen : isClose;

            return (
              <button
                key={panna}
                type="button"
                onClick={() => handleSelectPanna(panna)}
                className={cn(
                  "relative flex cursor-pointer flex-col items-center justify-center rounded-lg border px-1 py-2 font-mono text-xs font-bold transition-all select-none",
                  isSelectedForActive
                    ? "scale-102 border-primary bg-primary text-primary-foreground shadow-xs ring-1 ring-primary/40"
                    : isOpen || isClose
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border/60 bg-muted/50 text-foreground hover:bg-muted active:scale-95",
                )}
              >
                <span>{panna}</span>
                {isOpen && (
                  <span className="mt-0.5 rounded bg-primary px-1 text-[8px] font-extrabold tracking-wider text-primary-foreground uppercase">
                    Open
                  </span>
                )}
                {isClose && !isOpen && (
                  <span className="mt-0.5 rounded bg-secondary px-1 text-[8px] font-extrabold tracking-wider text-secondary-foreground uppercase">
                    Close
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Amount + Add */}
      <div className="space-y-2 rounded-xl border border-border/70 bg-card p-3 shadow-xs">
        <div className="grid grid-cols-6 gap-1 sm:gap-1.5">
          {BET_AMOUNT_PRESETS.map((amt) => {
            const isSelected = selectedAmount === amt;
            const label = amt >= 1000 ? `${amt / 1000}k` : `${amt}`;
            return (
              <button
                key={amt}
                type="button"
                onClick={() => setSelectedAmount(amt)}
                className={cn(
                  "cursor-pointer rounded-lg border py-1.5 text-center font-mono text-xs font-bold transition-all select-none",
                  isSelected
                    ? "scale-102 border-primary bg-primary text-primary-foreground shadow-xs"
                    : "border-border bg-transparent text-foreground hover:bg-primary/10 hover:text-primary",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <div className="relative flex-1">
            <span className="absolute top-1/2 left-3 -translate-y-1/2 text-xs font-bold text-muted-foreground">
              ₹
            </span>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              aria-label="Stake amount"
              value={String(selectedAmount)}
              onChange={(e) => {
                const parsed = Number.parseInt(
                  e.target.value.replace(/[^0-9]/g, ""),
                  10,
                );
                setSelectedAmount(Number.isNaN(parsed) ? 0 : parsed);
              }}
              className="h-9 w-full rounded-lg border border-border/70 bg-background pr-3 pl-7 font-mono text-xs font-bold focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <Button
            type="button"
            disabled={!canAdd}
            onClick={handleAddSangam}
            className="h-9 shrink-0 cursor-pointer gap-1.5 border border-primary/50 px-4 text-xs font-bold shadow-xs"
          >
            <IconPlus className="size-3.5 stroke-[3]" />
            <span>Add</span>
          </Button>
        </div>
      </div>

      {/* Queued Bet List */}
      {items.length === 0 ? (
        <div className="space-y-1.5 rounded-xl border border-border/70 bg-card p-5 text-center shadow-xs">
          <IconReceipt className="mx-auto size-6 stroke-1 text-muted-foreground" />
          <p className="text-xs font-semibold text-foreground">
            No Sangam Bets Added Yet
          </p>
        </div>
      ) : (
        <div className="space-y-2 rounded-xl border border-border/70 bg-card p-3 shadow-xs">
          <div className="max-h-60 space-y-1.5 overflow-y-auto pr-0.5">
            {items.map((item) => {
              const openAnk = getPannaAnk(item.openPanna);
              const closeAnk = getPannaAnk(item.closePanna);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-muted/40 p-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="flex shrink-0 items-center gap-1 font-mono text-xs font-black text-foreground">
                      <span className="rounded border border-primary/20 bg-primary/10 px-1.5 py-0.5 text-primary">
                        {item.openPanna}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        ✕
                      </span>
                      <span className="rounded border border-primary/20 bg-primary/10 px-1.5 py-0.5 text-primary">
                        {item.closePanna}
                      </span>
                    </div>

                    <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      Jodi {openAnk}
                      {closeAnk}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-xs font-bold text-foreground">
                      ₹{formatIndianNumber(item.amount)}
                    </span>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon-xs"
                      onClick={() =>
                        setItems((prev) => prev.filter((x) => x.id !== item.id))
                      }
                      className="border border-destructive/40"
                      aria-label="Remove bet"
                    >
                      <IconTrash className="size-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <GameActionBar
        totalStakeRupees={totalStakeRupees}
        betCount={effectiveBids.length}
        minBidRupees={minBidRupees}
        hasInvalidMinBid={hasInvalidMinBid}
        onClear={handleClear}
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
        gameName="Full Sangam"
        submittedBids={successSummary?.bids ?? 0}
        submittedAmount={successSummary?.amount ?? 0}
      />
    </div>
  );
}
