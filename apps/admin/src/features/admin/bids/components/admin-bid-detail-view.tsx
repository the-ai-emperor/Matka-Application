"use client";

import { PhoneLink } from "@repo/common/components/phone-link";
import type { MarketBetWithDetails } from "@repo/markets/types";
import { formatResultString } from "@repo/markets/utils";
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
  IconAlertCircle,
  IconArrowLeft,
  IconCalendar,
  IconCheck,
  IconClock,
  IconCopy,
  IconEdit,
  IconExternalLink,
  IconRefresh,
  IconTrash,
  IconTrophy,
} from "@tabler/icons-react";
import { useApiAction as useAction } from "@/lib/api-client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { getAdminBetByIdAction } from "../actions/admin-bids.actions";
import { DeleteBetModal } from "./delete-bet-modal";
import { EditBetModal } from "./edit-bet-modal";

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

function formatDurationSince(isoDate: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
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

export interface AdminBidDetailViewProps {
  bidId: string;
  initialBet: MarketBetWithDetails | null;
}

export function AdminBidDetailView({
  bidId,
  initialBet,
}: AdminBidDetailViewProps) {
  const router = useRouter();
  const [bet, setBet] = React.useState<MarketBetWithDetails | null>(initialBet);
  const [copiedId, setCopiedId] = React.useState(false);
  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);

  const { executeAsync: executeFetch, isExecuting: isRefreshing } = useAction(
    getAdminBetByIdAction,
  );

  const refresh = React.useCallback(async () => {
    const res = await executeFetch({ id: bidId });
    if (res?.data !== undefined) {
      setBet(res.data);
    }
  }, [executeFetch, bidId]);

  const handleCopyId = async () => {
    if (!bet) return;
    try {
      await navigator.clipboard.writeText(bet.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard may be unavailable
    }
  };

  if (!bet) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 border border-border text-xs"
            nativeButton={false}
            render={<Link href="/bids" />}
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Button>
        </div>
        <div className="space-y-2 rounded-xl border border-destructive/20 bg-destructive/5 p-8 text-center">
          <IconAlertCircle className="mx-auto size-6 text-destructive" />
          <p className="text-sm font-semibold text-foreground">Bet Not Found</p>
          <p className="text-xs text-muted-foreground">
            No bet found with ID #{bidId}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2 border border-border text-xs"
            nativeButton={false}
            render={<Link href="/bids" />}
          >
            Back to Bids
          </Button>
        </div>
      </div>
    );
  }

  const userName = bet.user?.name || "Player";
  const optionStr = bet.secondaryOption
    ? `${bet.primaryOption} × ${bet.secondaryOption}`
    : bet.primaryOption;

  const isWin = bet.winStatus === "win";
  const isLost = bet.winStatus === "lost";

  const titleColor = isWin
    ? "text-emerald-600 dark:text-emerald-400"
    : isLost
      ? "text-rose-600 dark:text-rose-400"
      : "text-amber-600 dark:text-amber-400";

  const statusBadgeClass = isWin
    ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
    : isLost
      ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
      : "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400";

  const userAmountLabel = isWin
    ? `+${formatRupees(bet.winAmount)}`
    : isLost
      ? `-${formatRupees(bet.amount)}`
      : formatRupees(bet.amount);

  const userAmountColor = isWin
    ? "text-emerald-600 dark:text-emerald-400"
    : isLost
      ? "text-rose-600 dark:text-rose-400"
      : "text-amber-600 dark:text-amber-400";

  // Net platform P&L: user win gives (stake - winAmount), user loss gives (+stake)
  const platformPnl = isWin
    ? bet.amount - bet.winAmount
    : isLost
      ? bet.amount
      : 0;

  const platformPnlLabel =
    !isWin && !isLost
      ? "Pending"
      : platformPnl >= 0
        ? `+${formatRupees(platformPnl)}`
        : `-${formatRupees(Math.abs(platformPnl))}`;

  const platformPnlColor =
    !isWin && !isLost
      ? "text-amber-600 dark:text-amber-400"
      : platformPnl >= 0
        ? "text-emerald-600 dark:text-emerald-400"
        : "text-rose-600 dark:text-rose-400";

  const settledAtIso = bet.result?.fullResultAt || bet.result?.halfResultAt;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            className="h-8 shrink-0 gap-1.5 border border-border text-xs"
            nativeButton={false}
            render={<Link href="/bids" />}
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Button>

          <h1
            className={cn(
              "truncate font-mono text-base font-bold tracking-tight sm:text-xl",
              titleColor,
            )}
          >
            #{bet.id.slice(0, 8)}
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

      {/* Wide Compact Card: Quick Stats */}
      <Card
        className="border-border/80 bg-card shadow-xs"
        size="sm"
      >
        <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="space-y-1">
            <span className="block text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
              Bid Status
            </span>
            <Badge
              variant="outline"
              className={cn("text-xs font-bold uppercase", statusBadgeClass)}
            >
              {bet.winStatus}
            </Badge>
          </div>

          <div className="space-y-1">
            <span className="block text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
              Result
            </span>
            {bet.resultId ? (
              <Link
                href={`/results/detail?id=${encodeURIComponent(bet.resultId)}`}
                className="inline-flex items-center gap-1 font-mono text-sm font-bold text-primary hover:underline"
              >
                <span>{formatResultString(bet.result)}</span>
                <IconExternalLink className="size-3 opacity-70" />
              </Link>
            ) : (
              <span className="block font-mono text-sm font-semibold text-amber-600 dark:text-amber-400">
                Pending
              </span>
            )}
          </div>

          <div className="space-y-1">
            <span className="block text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
              Amount
            </span>
            <span
              className={cn(
                "block font-mono text-base font-bold",
                userAmountColor,
              )}
            >
              {userAmountLabel}
            </span>
          </div>

          <div className="space-y-1">
            <span className="block text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
              Platform P&amp;L
            </span>
            <span
              className={cn(
                "block font-mono text-base font-bold",
                platformPnlColor,
              )}
            >
              {platformPnlLabel}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* 2 Left-Right Detail Cards */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left Card: Bid Options & Details */}
        <Card className="flex min-w-0 flex-col justify-between border-border/80 shadow-xs">
          <CardHeader className="border-b border-border/40 pb-2.5">
            <CardTitle className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
              Bid Information
            </CardTitle>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-3 text-xs">
            <div className="divide-y divide-border/30">
              <div className="flex items-center justify-between gap-3 py-2 first:pt-0">
                <span className="shrink-0 text-muted-foreground">Bet ID</span>
                <div className="flex min-w-0 items-center gap-1.5">
                  <code className="max-w-[200px] truncate rounded bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground sm:max-w-[260px]">
                    {bet.id}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    onClick={() => void handleCopyId()}
                    className="shrink-0 cursor-pointer border border-border"
                    title="Copy Bet ID"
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
                  User Name
                </span>
                <Link
                  href={`/user/detail?id=${encodeURIComponent(bet.authId)}`}
                  className="inline-flex items-center gap-1 truncate font-semibold text-primary hover:underline"
                >
                  <span className="truncate">{userName}</span>
                  <IconExternalLink className="size-3 shrink-0" />
                </Link>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">Phone</span>
                <PhoneLink phone={bet.user?.phone} />
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">Market</span>
                <Link
                  href={`/markets/detail?id=${encodeURIComponent(bet.marketId)}`}
                  className="inline-flex items-center gap-1 truncate font-semibold text-primary hover:underline"
                >
                  <span className="truncate">
                    {bet.market?.name || "Market"}
                  </span>
                  <IconExternalLink className="size-3 shrink-0" />
                </Link>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">
                  Game Type
                </span>
                <span className="rounded border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[11px] font-semibold text-blue-500 uppercase">
                  {bet.gameName}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">Session</span>
                <span
                  className={cn(
                    "rounded px-2 py-0.5 text-[11px] font-bold uppercase",
                    bet.session === "open"
                      ? "border border-blue-500/20 bg-blue-500/10 text-blue-400"
                      : bet.session === "close"
                        ? "border border-purple-500/20 bg-purple-500/10 text-purple-400"
                        : "bg-muted text-muted-foreground",
                  )}
                >
                  {bet.session || "N/A"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">Option</span>
                <span className="rounded border border-primary/25 bg-primary/10 px-2.5 py-0.5 font-mono text-xs font-bold text-primary">
                  {optionStr}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">
                  Stake Amount
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-foreground">
                    {formatRupees(bet.amount)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">Rate</span>
                <span className="font-mono font-semibold text-foreground">
                  {bet.rateMultiplier}x
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">
                  Potential Payout
                </span>
                <span className="font-mono font-semibold text-foreground">
                  {formatRupees(bet.potentialPayout)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">
                  Win Amount
                </span>
                <span
                  className={cn(
                    "font-mono font-bold",
                    isWin ? "text-emerald-500" : "text-muted-foreground",
                  )}
                >
                  {isWin ? `+${formatRupees(bet.winAmount)}` : formatRupees(0)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">Result</span>
                {bet.resultId ? (
                  <Link
                    href={`/results/detail?id=${encodeURIComponent(bet.resultId)}`}
                    className="inline-flex items-center gap-1 font-mono font-bold text-primary hover:underline"
                  >
                    <span>{formatResultString(bet.result)}</span>
                    <IconExternalLink className="size-3" />
                  </Link>
                ) : (
                  <span className="font-medium text-amber-500">Pending</span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-border/40 pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEditOpen(true)}
                className="h-8 cursor-pointer gap-1.5 border border-border text-xs font-semibold"
              >
                <IconEdit className="size-3.5" />
                <span>Edit Bid</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Right Card: Timeline Only */}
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
                  Bet Date (IST)
                </span>
                <span className="font-mono font-semibold text-foreground">
                  {bet.betDate}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <IconClock className="size-3.5" />
                  Bet Placed
                </span>
                <div className="text-right">
                  <span className="block font-mono font-medium text-foreground">
                    {dateTimeFormatter.format(new Date(bet.createdAt))}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {formatDurationSince(bet.createdAt)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <IconTrophy className="size-3.5" />
                  Result Time
                </span>
                {settledAtIso ? (
                  <div className="text-right">
                    <span className="block font-mono font-medium text-foreground">
                      {dateTimeFormatter.format(new Date(settledAtIso))}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {formatDurationSince(settledAtIso)}
                    </span>
                  </div>
                ) : (
                  <span className="font-medium text-amber-500">Pending</span>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <IconClock className="size-3.5" />
                  Last Updated
                </span>
                <div className="text-right">
                  <span className="block font-mono font-medium text-foreground">
                    {dateTimeFormatter.format(new Date(bet.updatedAt))}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {formatDurationSince(bet.updatedAt)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-border/40 pt-3">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => setIsDeleteOpen(true)}
                className="h-8 cursor-pointer gap-1.5 text-xs font-semibold"
              >
                <IconTrash className="size-3.5" />
                <span>Delete Bid</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <EditBetModal
        bet={bet}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onUpdated={setBet}
      />
      <DeleteBetModal
        bet={bet}
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onDeleted={() => router.replace("/bids")}
      />
    </div>
  );
}
