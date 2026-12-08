"use client";

import * as React from "react";
import { cn } from "@repo/ui/lib/utils";
import type { DayResultItem } from "../lib/chart-data-utils";

export interface PanelChartCellProps {
  result: DayResultItem | null;
}

export function PanelChartCell({ result }: PanelChartCellProps) {
  const isRedJodi = React.useMemo(() => {
    if (!result?.jodi || result.jodi.length !== 2) return false;
    const d1 = parseInt(result.jodi[0] ?? "", 10);
    const d2 = parseInt(result.jodi[1] ?? "", 10);
    if (Number.isNaN(d1) || Number.isNaN(d2)) return false;
    const diff = Math.abs(d1 - d2);
    return diff === 0 || diff === 5;
  }, [result?.jodi]);

  if (!result || (!result.openPanna && !result.closePanna && !result.jodi)) {
    return (
      <div className="flex h-8 items-center justify-center rounded border border-border/20 bg-muted/10 font-mono text-[9px] text-muted-foreground/40 select-none sm:h-9">
        ***
      </div>
    );
  }

  const openPanna =
    result.openPanna && result.openPanna.length === 3
      ? result.openPanna
      : "***";
  const closePanna =
    result.closePanna && result.closePanna.length === 3
      ? result.closePanna
      : "***";
  const jodi =
    result.jodi || (result.openDigit ? `${result.openDigit}*` : "**");

  return (
    <div
      className={cn(
        "flex h-8 w-full items-center justify-between gap-0.5 rounded border px-0.5 py-0.5 transition-colors sm:h-9",
        isRedJodi
          ? "border-red-500/30 bg-red-500/5 hover:bg-red-500/10"
          : "border-border/40 bg-card hover:bg-muted/30",
      )}
    >
      <div
        className={cn(
          "flex w-3 shrink-0 flex-col text-center font-mono text-[8px] leading-[1.05] select-none sm:text-[9px]",
          isRedJodi
            ? "font-bold text-red-600 dark:text-red-400"
            : "font-semibold text-muted-foreground",
        )}
      >
        <span>{openPanna[0]}</span>
        <span>{openPanna[1]}</span>
        <span>{openPanna[2]}</span>
      </div>

      <div className="flex flex-1 items-center justify-center">
        <span
          className={cn(
            "font-mono text-[10px] font-black tracking-tight sm:text-[11px]",
            isRedJodi ? "text-red-600 dark:text-red-400" : "text-primary",
          )}
        >
          {jodi}
        </span>
      </div>

      <div
        className={cn(
          "flex w-3 shrink-0 flex-col text-center font-mono text-[8px] leading-[1.05] select-none sm:text-[9px]",
          isRedJodi
            ? "font-bold text-red-600 dark:text-red-400"
            : "font-semibold text-muted-foreground",
        )}
      >
        <span>{closePanna[0]}</span>
        <span>{closePanna[1]}</span>
        <span>{closePanna[2]}</span>
      </div>
    </div>
  );
}
