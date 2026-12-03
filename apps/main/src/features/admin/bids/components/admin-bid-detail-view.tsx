"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconAlertCircle,
  IconArrowLeft,
  IconEdit,
  IconExternalLink,
  IconRefresh,
  IconTrash,
  IconTrophy,
} from "@tabler/icons-react";
import { useAction } from "next-safe-action/hooks";
import { formatDisplayPhone } from "@repo/auth/schemas";
import type { MarketBetWithDetails } from "@repo/markets/types";
import { formatRupees } from "@repo/transactions/utils";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import { cn } from "@repo/ui/lib/utils";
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

  if (!bet) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 border border-border text-xs"
            nativeButton={false}
            render={<Link href="/admin/bids" />}
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Button>
        </div>
        <div className="space-y-2 rounded-xl border border-destructive/20 bg-destructive/5 p-8 text-center">
          <IconAlertCircle className="mx-auto size-6 text-destructive" />
          <p className="text-sm font-semibold text-foreground">Bet Not Found</p>
          <p className="text-xs text-muted-foreground">
            No bet found with ID {bidId}
          </p>
          <Link href="/admin/bids">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2 border border-border text-xs"
            >
              Back to Bids Ledger
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const userName = bet.user?.name || "Player";
  const userPhone = bet.user?.phone ? formatDisplayPhone(bet.user.phone) : "";
  const optionStr = bet.secondaryOption
    ? `${bet.primaryOption} × ${bet.secondaryOption}`
    : bet.primaryOption;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 pb-2">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 border border-border text-xs"
            nativeButton={false}
            render={<Link href="/admin/bids" />}
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Button>
          <div>
            <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Bet Details
            </h1>
            <p className="font-mono text-xs text-muted-foreground">{bet.id}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refresh()}
            disabled={isRefreshing}
            className="h-8 cursor-pointer gap-1.5 border border-border text-xs"
          >
            <IconRefresh
              className={cn("size-3.5", isRefreshing && "animate-spin")}
            />
            <span className="hidden sm:inline">Refresh</span>
          </Button>

          <Link href="/admin/results">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 cursor-pointer gap-1.5 border border-border text-xs shadow-2xs"
            >
              <IconTrophy className="size-3.5 text-amber-500" />
              <span>Results</span>
            </Button>
          </Link>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsEditOpen(true)}
            className="h-8 cursor-pointer gap-1.5 border border-border text-xs"
          >
            <IconEdit className="size-3.5" />
            <span>Edit Bet</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsDeleteOpen(true)}
            className="h-8 cursor-pointer gap-1.5 border border-destructive/30 text-xs text-destructive hover:bg-destructive/10"
          >
            <IconTrash className="size-3.5" />
            <span>Delete</span>
          </Button>
        </div>
      </div>

      {/* Bet Overview Banner */}
      <Card className="rounded-xl border border-border/70 bg-card">
        <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-bold text-foreground">
                {bet.market?.name || "Market"}
              </span>
              <span className="rounded bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground capitalize">
                {bet.gameName}
              </span>
              {bet.session && (
                <span
                  className={cn(
                    "rounded px-2 py-0.5 text-[10px] font-bold uppercase",
                    bet.session === "open"
                      ? "border border-blue-500/20 bg-blue-500/10 text-blue-400"
                      : "border border-purple-500/20 bg-purple-500/10 text-purple-400",
                  )}
                >
                  {bet.session}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <span className="rounded border border-primary/20 bg-primary/10 px-2.5 py-0.5 font-mono text-base font-bold text-primary">
                {optionStr}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div>
              <span className="block text-xs text-muted-foreground">Stake</span>
              <span className="font-mono text-xl font-bold text-foreground">
                {formatRupees(bet.amount)}
              </span>
            </div>
            <div>
              <span className="block text-xs text-muted-foreground">
                Payout
              </span>
              <span
                className={cn(
                  "font-mono text-xl font-bold",
                  bet.winStatus === "win"
                    ? "text-emerald-500"
                    : "text-foreground",
                )}
              >
                {bet.winStatus === "win"
                  ? `+${formatRupees(bet.winAmount)}`
                  : formatRupees(bet.potentialPayout)}
              </span>
            </div>
            <div>
              <span className="block text-xs text-muted-foreground">
                Status
              </span>
              <Badge
                variant="outline"
                className={cn(
                  "mt-0.5 text-xs font-bold uppercase",
                  bet.winStatus === "win"
                    ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : bet.winStatus === "lost"
                      ? "border-rose-500/30 bg-rose-500/10 text-rose-600"
                      : "border-amber-500/30 bg-amber-500/10 text-amber-600",
                )}
              >
                {bet.winStatus}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="rounded-xl border border-border/70 bg-card">
          <CardContent className="space-y-3 p-4 text-xs">
            <h3 className="border-b border-border/40 pb-2 text-sm font-semibold text-foreground">
              Player Information
            </h3>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">User:</span>
              <Link
                href={`/admin/user/${encodeURIComponent(bet.authId)}`}
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                <span>{userName}</span>
                <IconExternalLink className="size-3" />
              </Link>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Phone:</span>
              <span className="font-mono font-medium text-foreground">
                {userPhone || "N/A"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">User ID:</span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {bet.authId}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-border/70 bg-card">
          <CardContent className="space-y-3 p-4 text-xs">
            <h3 className="border-b border-border/40 pb-2 text-sm font-semibold text-foreground">
              Market &amp; Timestamps
            </h3>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Market:</span>
              <Link
                href="/admin/markets"
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                <span>{bet.market?.name || "Market"}</span>
                <IconExternalLink className="size-3" />
              </Link>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Bet Date (IST):</span>
              <span className="font-mono text-foreground">{bet.betDate}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Placed Date:</span>
              <span className="font-mono text-foreground">
                {dateTimeFormatter.format(new Date(bet.createdAt))}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Last Updated:</span>
              <span className="font-mono text-foreground">
                {dateTimeFormatter.format(new Date(bet.updatedAt))}
              </span>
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
        onDeleted={() => router.replace("/admin/bids")}
      />
    </div>
  );
}

