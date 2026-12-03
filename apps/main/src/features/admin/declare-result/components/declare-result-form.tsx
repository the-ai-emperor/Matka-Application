"use client";

import * as React from "react";
import { canonicalizePanna, isCanonicalPanna } from "@repo/markets/utils";
import { Input } from "@repo/ui/components/ui/input";
import { cn } from "@repo/ui/lib/utils";
import type { AvailableMarketOption } from "./declare-result-market-options-list";
import { DeclareResultMarketSelect } from "./declare-result-market-select";
import { DeclareResultPannaPreview } from "./declare-result-panna-preview";

export interface DeclareResultFormProps {
  availableMarkets: AvailableMarketOption[];
  selectedMarketId: string;
  onSelectMarketId: (id: string) => void;
  openPanna: string;
  onOpenPannaChange: (val: string) => void;
  closePanna: string;
  onClosePannaChange: (val: string) => void;
  isHalfDeclared: boolean;
  isFullDeclared?: boolean;
}

export function DeclareResultForm({
  availableMarkets,
  selectedMarketId,
  onSelectMarketId,
  openPanna,
  onOpenPannaChange,
  closePanna,
  onClosePannaChange,
  isHalfDeclared,
  isFullDeclared = false,
}: DeclareResultFormProps) {
  const isOpenPannaInvalid =
    !isFullDeclared && openPanna.length === 3 && !isCanonicalPanna(openPanna);
  const isClosePannaInvalid =
    !isFullDeclared && closePanna.length === 3 && !isCanonicalPanna(closePanna);

  return (
    <div className="space-y-2 rounded-xl border border-primary/40 bg-card p-2.5 shadow-xs sm:p-3">
      <div className="grid grid-cols-1 items-start gap-2.5 sm:grid-cols-12">
        <div className="space-y-1 sm:col-span-6">
          <label className="block text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
            Markets
          </label>
          <DeclareResultMarketSelect
            availableMarkets={availableMarkets}
            selectedMarketId={selectedMarketId}
            onSelectMarketId={onSelectMarketId}
          />
        </div>

        <div className="space-y-1 sm:col-span-3">
          <label className="flex items-center justify-between text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
            <span>Open Panna</span>
            {isFullDeclared ? (
              <span className="font-mono text-[10px] font-semibold text-emerald-500">
                Declared
              </span>
            ) : isHalfDeclared ? (
              <span className="font-mono text-[10px] font-normal text-amber-500">
                Locked
              </span>
            ) : null}
          </label>
          <Input
            type="text"
            inputMode="numeric"
            maxLength={3}
            value={openPanna}
            disabled={isHalfDeclared || isFullDeclared}
            onChange={(e) =>
              onOpenPannaChange(e.target.value.replace(/\D/g, "").slice(0, 3))
            }
            onBlur={() => {
              if (
                !isFullDeclared &&
                openPanna.length === 3 &&
                !isCanonicalPanna(openPanna)
              ) {
                onOpenPannaChange(canonicalizePanna(openPanna));
              }
            }}
            className={cn(
              "h-8 border-primary/40 text-center font-mono text-xs font-bold tracking-widest",
              isOpenPannaInvalid &&
                "border-destructive text-destructive focus-visible:border-destructive",
            )}
          />
          {isOpenPannaInvalid && (
            <button
              type="button"
              onClick={() => onOpenPannaChange(canonicalizePanna(openPanna))}
              className="block cursor-pointer text-left font-mono text-[10px] font-semibold text-destructive hover:underline"
            >
              Invalid panna (set {canonicalizePanna(openPanna)})
            </button>
          )}
        </div>

        <div className="space-y-1 sm:col-span-3">
          <label className="flex items-center justify-between text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
            <span>Close Panna</span>
            {isFullDeclared && (
              <span className="font-mono text-[10px] font-semibold text-emerald-500">
                Declared
              </span>
            )}
          </label>
          <Input
            type="text"
            inputMode="numeric"
            maxLength={3}
            value={closePanna}
            disabled={isFullDeclared}
            onChange={(e) =>
              onClosePannaChange(e.target.value.replace(/\D/g, "").slice(0, 3))
            }
            onBlur={() => {
              if (
                !isFullDeclared &&
                closePanna.length === 3 &&
                !isCanonicalPanna(closePanna)
              ) {
                onClosePannaChange(canonicalizePanna(closePanna));
              }
            }}
            className={cn(
              "h-8 border-primary/40 text-center font-mono text-xs font-bold tracking-widest",
              isClosePannaInvalid &&
                "border-destructive text-destructive focus-visible:border-destructive",
            )}
          />
          {isClosePannaInvalid && (
            <button
              type="button"
              onClick={() => onClosePannaChange(canonicalizePanna(closePanna))}
              className="block cursor-pointer text-left font-mono text-[10px] font-semibold text-destructive hover:underline"
            >
              Invalid panna (set {canonicalizePanna(closePanna)})
            </button>
          )}
        </div>
      </div>

      {(openPanna || closePanna) && (
        <DeclareResultPannaPreview
          openPanna={openPanna}
          closePanna={closePanna}
        />
      )}
    </div>
  );
}

