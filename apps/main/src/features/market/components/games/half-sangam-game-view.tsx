"use client";

import * as React from "react";
import { IconPlus, IconReceipt, IconTrash } from "@tabler/icons-react";
import type { Market } from "@repo/markets/types";
import {
  ALL_220_PANNAS,
  ALL_ANKS,
  BET_AMOUNT_PRESETS,
  PANNA_TABS,
  formatIndianNumber,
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

type HalfSangamMode = "open" | "close";
type SangamField = "digit" | "panna";

interface QueuedHalfSangamBet {
  id: string;
  mode: HalfSangamMode;
  digit: string;
  panna: string;
  amount: number;
}

export interface HalfSangamGameViewProps {
  market: Market;
  rateInfo: EffectiveGameRateResult;
  defaultBidRupees: number;
  minBidRupees: number;
}

export function HalfSangamGameView({
  market,
  rateInfo,
  defaultBidRupees,
  minBidRupees,
}: HalfSangamGameViewProps) {
  const [mode, setMode] = React.useState<HalfSangamMode>("open");
  const [activeField, setActiveField] = React.useState<SangamField>("digit");
  const [activeAnkTab, setActiveAnkTab] = React.useState<PannaTab>("1");
  const [digit, setDigit] = React.useState<string | null>(null);
  const [panna, setPanna] = React.useState<string | null>(null);
  const [selectedAmount, setSelectedAmount] =
    React.useState<number>(defaultBidRupees);
  const [items, setItems] = React.useState<QueuedHalfSangamBet[]>([]);
  const [successSummary, setSuccessSummary] = React.useState<{
    bids: number;
    amount: number;
  } | null>(null);
  const { submitBets, isSubmitting, errorMessage, clearError } =
    usePlaceMarketBets();

  const displayedPannas = React.useMemo(
    () => getPannasByAnk(ALL_220_PANNAS, activeAnkTab),
    [activeAnkTab],
  );

  const handleModeChange = (nextMode: HalfSangamMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setDigit(null);
    setPanna(null);
    setActiveField("digit");
  };

  const handleSelectVal = (val: string) => {
    if (activeField === "digit") {
      setDigit(val);
      setActiveField("panna");
    } else {
      setPanna(val);
    }
  };

  const canAdd = Boolean(digit && panna && selectedAmount > 0);

  const handleAddSangam = () => {
    if (!digit || !panna || selectedAmount <= 0) return;
    setItems((prev) => {
      const idx = prev.findIndex(
        (b) => b.mode === mode && b.digit === digit && b.panna === panna,
      );
      if (idx >= 0) {
        return prev.map((b, i) =>
          i === idx ? { ...b, amount: selectedAmount } : b,
        );
      }
      return [
        ...prev,
        {
          id: `${mode}-${digit}-${panna}`,
          mode,
          digit,
          panna,
          amount: selectedAmount,
        },
      ];
    });
    setDigit(null);
    setPanna(null);
    setActiveField("digit");
  };

  const effectiveBids: QueuedHalfSangamBet[] =
    items.length > 0
      ? items
      : digit && panna && selectedAmount > 0
        ? [
            {
              id: `${mode}-${digit}-${panna}`,
              mode,
              digit,
              panna,
              amount: selectedAmount,
            },
          ]
        : [];

  const totalStakeRupees = effectiveBids.reduce((sum, b) => sum + b.amount, 0);
  const hasInvalidMinBid = effectiveBids.some((b) => b.amount < minBidRupees);

  const handleClear = () => {
    clearError();
    setItems([]);
    setDigit(null);
    setPanna(null);
    setActiveField("digit");
  };

  const handleSubmit = async () => {
    if (effectiveBids.length === 0 || hasInvalidMinBid) return;
    const res = await submitBets({
      marketId: market.id,
      gameType: "half_sangam",
      session: mode,
      bets: effectiveBids.map((b) => ({
        primaryOption: b.digit,
        secondaryOption: b.panna,
        session: b.mode,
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

  const digitLabel = mode === "open" ? "Open Digit" : "Close Digit";
  const pannaLabel = mode === "open" ? "Close Panna" : "Open Panna";

  return (
    <div className="space-y-3 pb-44">
      <MarketGameHeader
        market={market}
        rateDisplay={rateInfo.rateDisplay}
      />

      {/* Open / Close Mode */}
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant={mode === "open" ? "default" : "outline"}
          onClick={() => handleModeChange("open")}
          className="h-10 cursor-pointer border text-xs font-black tracking-wider uppercase"
        >
          Open
        </Button>
        <Button
          type="button"
          variant={mode === "close" ? "default" : "outline"}
          onClick={() => handleModeChange("close")}
          className="h-10 cursor-pointer border text-xs font-black tracking-wider uppercase"
        >
          Close
        </Button>
      </div>

      {/* Side Picker */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setActiveField("digit")}
          className={cn(
            "relative flex cursor-pointer flex-col items-start justify-center rounded-xl border p-2.5 text-left transition-all select-none",
            activeField === "digit"
              ? "border-primary bg-primary text-primary-foreground shadow-xs"
              : "border-border bg-card text-foreground hover:bg-muted/50",
          )}
        >
          <span
            className={cn(
              "text-[11px] font-bold tracking-wider uppercase",
              activeField === "digit"
                ? "text-primary-foreground/80"
                : "text-muted-foreground",
            )}
          >
            {digitLabel}
          </span>
          <span
            className={cn(
              "mt-0.5 font-mono text-base leading-tight font-bold",
              activeField === "digit"
                ? "text-primary-foreground"
                : digit
                  ? "text-foreground"
                  : "text-muted-foreground/40",
            )}
          >
            {digit || "—"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveField("panna")}
          className={cn(
            "relative flex cursor-pointer flex-col items-start justify-center rounded-xl border p-2.5 text-left transition-all select-none",
            activeField === "panna"
              ? "border-primary bg-primary text-primary-foreground shadow-xs"
              : "border-border bg-card text-foreground hover:bg-muted/50",
          )}
        >
          <span
            className={cn(
              "text-[11px] font-bold tracking-wider uppercase",
              activeField === "panna"
                ? "text-primary-foreground/80"
                : "text-muted-foreground",
            )}
          >
            {pannaLabel}
          </span>
          <span
            className={cn(
              "mt-0.5 font-mono text-base leading-tight font-bold",
              activeField === "panna"
                ? "text-primary-foreground"
                : panna
                  ? "text-foreground"
                  : "text-muted-foreground/40",
            )}
          >
            {panna || "—"}
          </span>
        </button>
      </div>

      {/* Selector */}
      {activeField === "digit" ? (
        <div className="space-y-2 rounded-xl border border-border/70 bg-card p-3 shadow-xs">
          <div className="grid grid-cols-5 gap-1.5 pt-1 sm:grid-cols-10">
            {ALL_ANKS.map((ank) => (
              <button
                key={ank}
                type="button"
                onClick={() => handleSelectVal(ank)}
                className={cn(
                  "flex cursor-pointer items-center justify-center rounded-lg border py-3 font-mono text-sm font-bold transition-all select-none",
                  digit === ank
                    ? "scale-102 border-primary bg-primary text-primary-foreground shadow-xs ring-1 ring-primary/40"
                    : "border-border/60 bg-muted/50 text-foreground hover:bg-muted active:scale-95",
                )}
              >
                {ank}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-2 rounded-xl border border-border/70 bg-card p-3 shadow-xs">
          <div className="no-scrollbar -mx-1 flex items-center gap-1 overflow-x-auto px-1 pb-1">
            {PANNA_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveAnkTab(tab)}
                className={cn(
                  "shrink-0 cursor-pointer rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold transition-all select-none",
                  activeAnkTab === tab
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted",
                )}
              >
                {tab === "ALL" ? "All" : `Ank ${tab}`}
              </button>
            ))}
          </div>

          <div className="grid max-h-60 grid-cols-4 gap-1.5 overflow-y-auto pt-1 pr-0.5 sm:grid-cols-6">
            {displayedPannas.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleSelectVal(item)}
                className={cn(
                  "flex cursor-pointer items-center justify-center rounded-lg border px-1 py-2 font-mono text-xs font-bold transition-all select-none",
                  panna === item
                    ? "scale-102 border-primary bg-primary text-primary-foreground shadow-xs ring-1 ring-primary/40"
                    : "border-border/60 bg-muted/50 text-foreground hover:bg-muted active:scale-95",
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}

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
            No Half Sangam Bets Added Yet
          </p>
        </div>
      ) : (
        <div className="space-y-2 rounded-xl border border-border/70 bg-card p-3 shadow-xs">
          <div className="max-h-60 space-y-1.5 overflow-y-auto pr-0.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-muted/40 p-2 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <div className="flex shrink-0 items-center gap-1 font-mono text-xs font-black text-foreground">
                    <span className="rounded border border-primary/20 bg-primary/10 px-1.5 py-0.5 text-primary">
                      {item.digit}
                    </span>
                    <span className="text-[10px] text-muted-foreground">✕</span>
                    <span className="rounded border border-primary/20 bg-primary/10 px-1.5 py-0.5 text-primary">
                      {item.panna}
                    </span>
                  </div>

                  <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                    {item.mode}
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
            ))}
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
        gameName="Half Sangam"
        submittedBids={successSummary?.bids ?? 0}
        submittedAmount={successSummary?.amount ?? 0}
      />
    </div>
  );
}
