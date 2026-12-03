"use client";

import * as React from "react";
import { IconClock, IconClockCheck, IconTrash } from "@tabler/icons-react";
import type { MarketResult } from "@repo/markets/types";
import { computeResultStatus, formatResultString } from "@repo/markets/utils";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import { Card, CardContent } from "@repo/ui/components/ui/card";

export interface ResultSummaryCardProps {
  result: MarketResult;
  onDelete?: () => void;
}

const resultDateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

function formatResultDate(iso?: string | null): string {
  if (!iso) return "Not Declared";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Not Declared";
  return resultDateTimeFormatter.format(d);
}

export function ResultSummaryCard({
  result,
  onDelete,
}: ResultSummaryCardProps) {
  const status = computeResultStatus(result);
  const resultStr = formatResultString(result);
  const isFull = status === "full";
  const isHalf = status === "half";

  const halfSangamOpen = result.openDigit
    ? `${result.openDigit} × ${result.closePanna || "***"}`
    : "—";
  const halfSangamClose = result.closeDigit
    ? `${result.closeDigit} × ${result.openPanna || "***"}`
    : "—";
  const fullSangam = result.openPanna
    ? `${result.openPanna} × ${result.closePanna || "***"}`
    : "—";

  return (
    <Card className="w-full overflow-hidden border-border/70 bg-card shadow-xs">
      <CardContent>
        <div className="flex flex-col justify-between gap-2 pb-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className={`text-[10px] font-bold ${
                isFull
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                  : isHalf
                    ? "border-amber-500/20 bg-amber-500/10 text-amber-500"
                    : "border-rose-500/20 bg-rose-500/10 text-rose-500"
              }`}
            >
              {isFull
                ? "Full Declared"
                : isHalf
                  ? "Half Declared"
                  : "Not Declared"}
            </Badge>

            {onDelete && (
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={onDelete}
                className="h-6 cursor-pointer gap-1 border-rose-500/30 px-2 text-[10px] font-semibold text-rose-500 hover:bg-rose-500/10 hover:text-rose-600"
                title="Delete Result"
              >
                <IconTrash className="size-3" />
                <span>Delete Result</span>
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <IconClock className="size-3 shrink-0 text-amber-500" />
              <span>
                Half:{" "}
                <strong className="font-medium text-foreground">
                  {formatResultDate(result.halfResultAt)}
                </strong>
              </span>
            </span>
            <span className="hidden text-border/60 sm:inline">•</span>
            <span className="flex items-center gap-1.5">
              <IconClockCheck className="size-3 shrink-0 text-emerald-500" />
              <span>
                Full:{" "}
                <strong className="font-medium text-foreground">
                  {formatResultDate(result.fullResultAt)}
                </strong>
              </span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-2 lg:grid-cols-12">
          <div className="flex flex-col items-center justify-center rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-center lg:col-span-3">
            <span className="font-mono text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
              Outcome
            </span>
            <div className="mt-0.5 font-mono text-xl font-black tracking-widest text-primary sm:text-2xl">
              {resultStr}
            </div>
          </div>

          <div className="grid grid-cols-5 gap-1.5 text-center lg:col-span-5">
            <div className="flex flex-col justify-center rounded-md border border-border/60 bg-muted/20 p-1.5">
              <span className="block text-[9px] font-semibold text-muted-foreground uppercase">
                Open Panna
              </span>
              <span className="mt-0.5 block font-mono text-xs font-bold text-foreground">
                {result.openPanna || "—"}
              </span>
            </div>
            <div className="flex flex-col justify-center rounded-md border border-primary/25 bg-primary/5 p-1.5">
              <span className="block text-[9px] font-bold text-primary uppercase">
                Open Ank
              </span>
              <span className="mt-0.5 block font-mono text-xs font-black text-primary">
                {result.openDigit || "—"}
              </span>
            </div>
            <div className="flex flex-col justify-center rounded-md border border-amber-500/25 bg-amber-500/5 p-1.5">
              <span className="block text-[9px] font-bold text-amber-500 uppercase">
                Jodi
              </span>
              <span className="mt-0.5 block font-mono text-xs font-black text-amber-500">
                {result.jodi ||
                  (result.openDigit ? `${result.openDigit}*` : "—")}
              </span>
            </div>
            <div className="flex flex-col justify-center rounded-md border border-primary/25 bg-primary/5 p-1.5">
              <span className="block text-[9px] font-bold text-primary uppercase">
                Close Ank
              </span>
              <span className="mt-0.5 block font-mono text-xs font-black text-primary">
                {result.closeDigit || "—"}
              </span>
            </div>
            <div className="flex flex-col justify-center rounded-md border border-border/60 bg-muted/20 p-1.5">
              <span className="block text-[9px] font-semibold text-muted-foreground uppercase">
                Close Panna
              </span>
              <span className="mt-0.5 block font-mono text-xs font-bold text-foreground">
                {result.closePanna || "—"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-center text-xs lg:col-span-4">
            <div className="flex flex-col justify-center rounded-md border border-border/60 bg-muted/20 p-1.5">
              <span className="block truncate text-[9px] font-semibold text-muted-foreground uppercase">
                Half (Open)
              </span>
              <span className="mt-0.5 block truncate font-mono text-xs font-bold text-primary">
                {halfSangamOpen}
              </span>
            </div>
            <div className="flex flex-col justify-center rounded-md border border-border/60 bg-muted/20 p-1.5">
              <span className="block truncate text-[9px] font-semibold text-muted-foreground uppercase">
                Half (Close)
              </span>
              <span className="mt-0.5 block truncate font-mono text-xs font-bold text-primary">
                {halfSangamClose}
              </span>
            </div>
            <div className="flex flex-col justify-center rounded-md border border-border/60 bg-muted/20 p-1.5">
              <span className="block truncate text-[9px] font-semibold text-muted-foreground uppercase">
                Full Sangam
              </span>
              <span className="mt-0.5 block truncate font-mono text-xs font-bold text-emerald-400">
                {fullSangam}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

