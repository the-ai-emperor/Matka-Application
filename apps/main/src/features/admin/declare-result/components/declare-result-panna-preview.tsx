"use client";

import * as React from "react";
import { getPannaAnk, isCanonicalPanna } from "@repo/markets/utils";

export interface DeclareResultPannaPreviewProps {
  openPanna: string;
  closePanna: string;
}

export function DeclareResultPannaPreview({
  openPanna,
  closePanna,
}: DeclareResultPannaPreviewProps) {
  const hasNormOpen = openPanna.length === 3;
  const hasNormClose = closePanna.length === 3;
  const isOpenValid = hasNormOpen && isCanonicalPanna(openPanna);
  const isCloseValid = hasNormClose && isCanonicalPanna(closePanna);

  const openAnk = hasNormOpen ? String(getPannaAnk(openPanna)) : "-";
  const closeAnk = hasNormClose ? String(getPannaAnk(closePanna)) : "-";
  const jodi =
    hasNormOpen && hasNormClose
      ? `${openAnk}${closeAnk}`
      : hasNormOpen
        ? `${openAnk}*`
        : "--";
  const resultStr = `${openPanna || "***"}-${jodi}-${closePanna || "***"}`;

  return (
    <div className="space-y-2.5 rounded-xl bg-muted/20 p-2.5 sm:p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5">
        <span />
        <span className="font-mono text-base font-black tracking-widest text-primary sm:text-lg">
          {resultStr}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center font-mono sm:grid-cols-6">
        <div className="rounded-lg border border-border/70 bg-background/90 p-2 shadow-2xs">
          <span className="block font-sans text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
            Open Ank
          </span>
          <span className="mt-0.5 block text-xl font-black text-foreground sm:text-2xl">
            {openAnk}
          </span>
        </div>

        <div className="rounded-lg border border-border/70 bg-background/90 p-2 shadow-2xs">
          <span className="block font-sans text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
            Close Ank
          </span>
          <span className="mt-0.5 block text-xl font-black text-foreground sm:text-2xl">
            {closeAnk}
          </span>
        </div>

        <div className="rounded-lg border border-primary/35 bg-primary/10 p-2 shadow-2xs">
          <span className="block font-sans text-[10px] font-black tracking-wider text-primary uppercase">
            Jodi
          </span>
          <span className="mt-0.5 block text-xl font-black text-primary sm:text-2xl">
            {jodi}
          </span>
        </div>

        <div className="flex flex-col justify-center rounded-lg border border-border/70 bg-background/90 p-2 shadow-2xs">
          <span className="block font-sans text-[9px] text-muted-foreground uppercase">
            Half (Open)
          </span>
          <span className="mt-0.5 truncate text-xs font-bold text-foreground sm:text-sm">
            {hasNormOpen && hasNormClose ? `${openAnk} × ${closePanna}` : "-"}
          </span>
        </div>

        <div className="flex flex-col justify-center rounded-lg border border-border/70 bg-background/90 p-2 shadow-2xs">
          <span className="block font-sans text-[9px] text-muted-foreground uppercase">
            Half (Close)
          </span>
          <span className="mt-0.5 truncate text-xs font-bold text-foreground sm:text-sm">
            {hasNormOpen && hasNormClose ? `${closeAnk} × ${openPanna}` : "-"}
          </span>
        </div>

        <div className="flex flex-col justify-center rounded-lg border border-border/70 bg-background/90 p-2 shadow-2xs">
          <span className="block font-sans text-[9px] text-muted-foreground uppercase">
            Full Sangam
          </span>
          <span className="mt-0.5 truncate text-xs font-bold text-foreground sm:text-sm">
            {hasNormOpen && hasNormClose ? `${openPanna} × ${closePanna}` : "-"}
          </span>
        </div>
      </div>

      {((hasNormOpen && !isOpenValid) || (hasNormClose && !isCloseValid)) && (
        <p className="font-mono text-[10px] text-amber-500">
          {!isOpenValid && hasNormOpen
            ? `Open ${openPanna} is non-canonical. `
            : ""}
          {!isCloseValid && hasNormClose
            ? `Close ${closePanna} is non-canonical.`
            : ""}
        </p>
      )}
    </div>
  );
}

