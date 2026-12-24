"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconArrowLeft,
  IconCalendar,
  IconCheck,
  IconClock,
  IconClockCheck,
  IconCopy,
  IconEdit,
  IconExternalLink,
  IconRefresh,
  IconTrash,
} from "@tabler/icons-react";
import { useApiAction as useAction } from "@/lib/api-client";
import type { ResultDetailsResponse } from "@repo/markets/types";
import { computeResultStatus, formatResultString } from "@repo/markets/utils";
import { formatRupees } from "@repo/transactions/utils";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { cn } from "@repo/ui/lib/utils";
import {
  deleteMarketResultAction,
  getResultDetailsAction,
} from "../actions/admin-results.actions";
import { DeleteResultDialog } from "./delete-result-dialog";
import { ResultBetsSection } from "./result-bets-section";
import { ResultNotFoundState } from "./result-not-found-state";

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

function formatIsoTimestamp(iso?: string | null): string {
  if (!iso) return "Not Declared";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Not Declared";
  return dateTimeFormatter.format(d);
}

function formatDurationSince(iso?: string | null): string | null {
  if (!iso) return null;
  const diffMs = Math.max(0, Date.now() - new Date(iso).getTime());
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;
  const years = Math.floor(months / 12);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}

export interface ResultDetailsViewProps {
  initialDetails: ResultDetailsResponse | null;
  onBack?: () => void;
}

export function ResultDetailsView({
  initialDetails,
  onBack,
}: ResultDetailsViewProps) {
  const router = useRouter();
  const handleBack = React.useCallback(() => {
    if (onBack) {
      onBack();
    } else {
      router.push("/results");
    }
  }, [onBack, router]);

  const [details, setDetails] = React.useState<ResultDetailsResponse | null>(
    initialDetails,
  );
  const [copiedId, setCopiedId] = React.useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);

  const { executeAsync: executeLoadDetails, isExecuting: isRefreshing } =
    useAction(getResultDetailsAction);
  const { executeAsync: executeDelete, isExecuting: isDeleting } = useAction(
    deleteMarketResultAction,
  );

  const resultId = details?.result.id;
  const refresh = React.useCallback(async () => {
    if (!resultId) return;
    const res = await executeLoadDetails({
      resultId,
      filter: "win",
      page: 1,
      limit: 25,
    });
    if (res?.data) {
      setDetails(res.data);
    }
  }, [resultId, executeLoadDetails]);

  const handleCopyId = async () => {
    if (!details?.result.id) return;
    try {
      await navigator.clipboard.writeText(details.result.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard may be unavailable
    }
  };

  const handleConfirmDelete = async () => {
    if (!details) return;
    setDeleteError(null);

    const res = await executeDelete({
      resultId: details.result.id,
    });

    if (res?.serverError?.message) {
      setDeleteError(res.serverError.message);
      return;
    }

    setIsDeleteDialogOpen(false);
    router.push(
      `/declare-result?marketId=${encodeURIComponent(details.market.id)}&date=${encodeURIComponent(details.result.resultDate)}`,
    );
  };

  if (!details) {
    return <ResultNotFoundState onBack={handleBack} />;
  }

  const { result, market, stats } = details;
  const status = computeResultStatus(result);
  const isFull = status === "full";
  const isHalf = status === "half";
  const resultStr = formatResultString(result);

  const halfSangamOpen = result.openDigit
    ? `${result.openDigit} × ${result.closePanna || "***"}`
    : "—";
  const halfSangamClose = result.closeDigit
    ? `${result.closeDigit} × ${result.openPanna || "***"}`
    : "—";
  const fullSangam = result.openPanna
    ? `${result.openPanna} × ${result.closePanna || "***"}`
    : "—";

  const netMargin = stats.totalInflow - stats.totalPayout;
  const netPositive = netMargin >= 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleBack}
            className="h-8 shrink-0 cursor-pointer gap-1.5 border border-border text-xs"
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Button>

          <h1
            className={cn(
              "truncate font-mono text-base font-bold tracking-tight sm:text-xl",
              isFull
                ? "text-emerald-600 dark:text-emerald-400"
                : isHalf
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-foreground",
            )}
          >
            #{result.id.slice(0, 8)}
          </h1>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void refresh()}
          disabled={isRefreshing}
          className="h-8 shrink-0 cursor-pointer gap-1.5 border border-border/70 px-2.5 text-xs font-semibold shadow-2xs"
          aria-label="Refresh"
          title="Refresh"
        >
          <IconRefresh
            className={cn(
              "size-3.5",
              isRefreshing && "animate-spin text-primary",
            )}
          />
          <span className="hidden sm:inline">
            {isRefreshing ? "Refreshing..." : "Refresh"}
          </span>
        </Button>
      </div>

      {/* Section 1: Wide Quick Info Box for Result Numbers */}
      <Card
        className="w-full overflow-hidden border-border/80 bg-card shadow-xs"
        size="sm"
      >
        <CardContent>
          <div className="grid grid-cols-1 items-stretch gap-2 lg:grid-cols-12">
            <div className="flex flex-col items-center justify-center rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-center lg:col-span-3">
              <span className="font-mono text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                Full Result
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
                <span className="mt-0.5 block truncate font-mono text-xs font-bold text-emerald-500">
                  {fullSangam}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 2: 2 Boxes (Info & P&L + Edit Button | Timeline + Delete Button) */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Box 1: Result ID, Market Name, Status, Platform Inflow, Payout, P&L + Edit */}
        <Card className="flex min-w-0 flex-col justify-between border-border/80 shadow-xs">
          <CardHeader className="border-b border-border/40 pb-2.5">
            <CardTitle className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
              Result Info &amp; P&amp;L
            </CardTitle>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-3 text-xs">
            <div className="divide-y divide-border/30">
              <div className="flex items-center justify-between gap-3 py-2 first:pt-0">
                <span className="shrink-0 text-muted-foreground">
                  Result ID
                </span>
                <div className="flex min-w-0 items-center gap-1.5">
                  <code className="max-w-[200px] truncate rounded bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground sm:max-w-[260px]">
                    {result.id}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    onClick={() => void handleCopyId()}
                    className="shrink-0 cursor-pointer border border-border"
                    title="Copy Result ID"
                  >
                    {copiedId ? (
                      <IconCheck className="size-3.5 text-emerald-500" />
                    ) : (
                      <IconCopy className="size-3.5" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">
                  Market Name
                </span>
                <Link
                  href={`/markets/detail?id=${encodeURIComponent(market.id)}`}
                  className="inline-flex items-center gap-1 truncate font-semibold text-primary hover:underline"
                >
                  <span className="truncate">{market.name}</span>
                  <IconExternalLink className="size-3 shrink-0" />
                </Link>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">Status</span>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[10px] font-bold uppercase",
                    isFull
                      ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                      : isHalf
                        ? "border-amber-500/20 bg-amber-500/10 text-amber-500"
                        : "border-rose-500/20 bg-rose-500/10 text-rose-500",
                  )}
                >
                  {isFull
                    ? "Full Declared"
                    : isHalf
                      ? "Half Declared"
                      : "Not Declared"}
                </Badge>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">
                  Total Platform Inflow
                </span>
                <span className="font-mono font-bold text-foreground">
                  {formatRupees(stats.totalInflow)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">
                  Total Payout
                </span>
                <span className="font-mono font-bold text-rose-500">
                  {formatRupees(stats.totalPayout)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">
                  Platform P&amp;L
                </span>
                <span
                  className={cn(
                    "font-mono font-bold",
                    netPositive ? "text-emerald-500" : "text-rose-500",
                  )}
                >
                  {netPositive ? "+" : "-"}
                  {formatRupees(Math.abs(netMargin))}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">
                  Players &amp; Bets
                </span>
                <span className="font-mono font-medium text-foreground">
                  {stats.affectedUsersCount} players · {stats.totalBetsCount}{" "}
                  bets ({stats.winningBetsCount}W / {stats.losingBetsCount}L)
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-border/40 pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 border border-border text-xs font-semibold"
                nativeButton={false}
                render={
                  <Link
                    href={`/declare-result?marketId=${encodeURIComponent(market.id)}&date=${encodeURIComponent(result.resultDate)}`}
                  />
                }
              >
                <IconEdit className="size-3.5" />
                <span>Edit Result</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Box 2: Timeline Only (Result Date, Created At, Half Declared, Full Declared, Last Updated) + Delete */}
        <Card className="flex min-w-0 flex-col justify-between border-border/80 shadow-xs">
          <CardHeader className="border-b border-border/40 pb-2.5">
            <CardTitle className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
              Timeline
            </CardTitle>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-3 text-xs">
            <div className="divide-y divide-border/30">
              <div className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <IconCalendar className="size-3.5" />
                  Result Date
                </span>
                <span className="font-mono font-semibold text-foreground">
                  {result.resultDate}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <IconClock className="size-3.5" />
                  Created At
                </span>
                <div className="text-right">
                  <span className="block font-mono font-medium text-foreground">
                    {formatIsoTimestamp(result.createdAt)}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {formatDurationSince(result.createdAt)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <IconClock className="size-3.5 text-amber-500" />
                  Half Declared
                </span>
                <div className="text-right">
                  <span className="block font-mono font-medium text-foreground">
                    {formatIsoTimestamp(result.halfResultAt)}
                  </span>
                  {result.halfResultAt && (
                    <span className="text-[11px] text-muted-foreground">
                      {formatDurationSince(result.halfResultAt)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <IconClockCheck className="size-3.5 text-emerald-500" />
                  Full Declared
                </span>
                <div className="text-right">
                  <span className="block font-mono font-medium text-foreground">
                    {formatIsoTimestamp(result.fullResultAt)}
                  </span>
                  {result.fullResultAt && (
                    <span className="text-[11px] text-muted-foreground">
                      {formatDurationSince(result.fullResultAt)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <IconClock className="size-3.5" />
                  Last Updated
                </span>
                <div className="text-right">
                  <span className="block font-mono font-medium text-foreground">
                    {formatIsoTimestamp(result.updatedAt)}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {formatDurationSince(result.updatedAt)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-border/40 pt-3">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => {
                  setDeleteError(null);
                  setIsDeleteDialogOpen(true);
                }}
                className="h-8 cursor-pointer gap-1.5 text-xs font-semibold"
                title="Delete this result and revert bets"
              >
                <IconTrash className="size-3.5" />
                <span>Delete Result</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <section className="space-y-3">
        <ResultBetsSection
          key={result.id}
          resultId={result.id}
          hideTitle
          initialStats={details.stats}
          initialBets={details.bets}
          initialTotalFiltered={details.totalFiltered}
        />
      </section>

      <DeleteResultDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={() => void handleConfirmDelete()}
        isPending={isDeleting}
        marketName={market.name}
        resultDate={result.resultDate}
        resultOutcome={resultStr}
        errorMessage={deleteError}
      />
    </div>
  );
}
