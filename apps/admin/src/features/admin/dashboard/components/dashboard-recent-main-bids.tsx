"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconArrowRight,
  IconLoader2,
  IconTicket,
} from "@tabler/icons-react";
import type {
  BetSession,
  MarketBetWithDetails,
  WinningStatus,
} from "@repo/markets/types";
import { formatRupees } from "@repo/transactions/utils";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { Input } from "@repo/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import { DashboardRecentBidItem } from "./dashboard-recent-bid-item";

const SESSION_OPTS: { value: BetSession | "none"; label: string }[] = [
  { value: "none", label: "No Session" },
  { value: "open", label: "Open Session" },
  { value: "close", label: "Close Session" },
];

const STATUS_OPTS: { value: WinningStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "win", label: "Win" },
  { value: "lost", label: "Lost" },
  { value: "refunded", label: "Refunded" },
  { value: "cancelled", label: "Cancelled" },
];

function DummyEditBetForm({
  bet,
  onClose,
  onSave,
}: {
  bet: MarketBetWithDetails;
  onClose: () => void;
  onSave: (updated: MarketBetWithDetails) => void;
}) {
  const [amountRupees, setAmountRupees] = React.useState<number>(bet.amount);
  const [session, setSession] = React.useState<BetSession | "none">(
    bet.session ?? "none",
  );
  const [primaryOption, setPrimaryOption] = React.useState<string>(
    bet.primaryOption,
  );
  const [secondaryOption, setSecondaryOption] = React.useState<string>(
    bet.secondaryOption || "",
  );
  const [winStatus, setWinStatus] = React.useState<WinningStatus>(
    bet.winStatus,
  );
  const [winRupees, setWinRupees] = React.useState<number>(() => {
    const mult = bet.rateMultiplier || 1;
    return bet.winAmount > 0 ? bet.winAmount : Math.round(bet.amount * mult);
  });
  const [error, setError] = React.useState<string | null>(null);

  const mult = bet.rateMultiplier || 1;
  const potentialPayout = Math.round(amountRupees * mult);

  const selectedSessionLabel =
    SESSION_OPTS.find((o) => o.value === session)?.label ?? "No Session";
  const selectedStatusLabel =
    STATUS_OPTS.find((o) => o.value === winStatus)?.label ?? "Pending";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(amountRupees) || amountRupees <= 0) {
      setError("Stake amount must be greater than ₹0");
      return;
    }
    if (!primaryOption.trim()) {
      setError("Primary number cannot be empty");
      return;
    }

    const roundedAmount = Math.round(amountRupees);
    onSave({
      ...bet,
      amount: roundedAmount,
      potentialPayout: Math.round(roundedAmount * mult),
      session: session === "none" ? null : session,
      primaryOption: primaryOption.trim(),
      secondaryOption: secondaryOption.trim() || null,
      winStatus,
      winAmount: winStatus === "win" ? Math.round(winRupees) : 0,
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3.5"
    >
      {error ? (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive">
          <IconAlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-muted-foreground">
            Stake Amount (₹)
          </label>
          <Input
            type="number"
            inputMode="numeric"
            min="1"
            value={amountRupees || ""}
            onChange={(e) => setAmountRupees(Number(e.target.value))}
            className="h-9 text-xs font-bold"
          />
        </div>

        <div className="flex flex-col space-y-1">
          <label className="text-[11px] font-semibold text-muted-foreground">
            Session
          </label>
          <Select
            value={session}
            onValueChange={(v) => setSession(v as BetSession | "none")}
          >
            <SelectTrigger className="h-9 w-full text-xs">
              <SelectValue>{selectedSessionLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {SESSION_OPTS.map((opt) => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-muted-foreground">
            Primary Number
          </label>
          <Input
            value={primaryOption}
            onChange={(e) => setPrimaryOption(e.target.value)}
            className="h-9 font-mono text-xs font-bold uppercase"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-muted-foreground">
            Secondary Number
          </label>
          <Input
            value={secondaryOption}
            onChange={(e) => setSecondaryOption(e.target.value)}
            className="h-9 font-mono text-xs font-bold uppercase"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
        <div className="flex flex-col space-y-1">
          <label className="text-[11px] font-semibold text-muted-foreground">
            Win Status
          </label>
          <Select
            value={winStatus}
            onValueChange={(v) => setWinStatus(v as WinningStatus)}
          >
            <SelectTrigger className="h-9 w-full text-xs">
              <SelectValue>{selectedStatusLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {STATUS_OPTS.map((opt) => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {winStatus === "win" ? (
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-emerald-600">
                Win Amount (₹)
              </label>
              <Button
                type="button"
                variant="link"
                size="xs"
                onClick={() => setWinRupees(potentialPayout)}
                className="h-auto p-0 text-[10px] font-medium"
              >
                Auto ({mult}x)
              </Button>
            </div>
            <Input
              type="number"
              inputMode="numeric"
              min="0"
              value={winRupees}
              onChange={(e) => setWinRupees(Number(e.target.value))}
              className="h-9 border-emerald-500/40 text-xs font-bold text-emerald-600"
            />
          </div>
        ) : (
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">
              Potential Return
            </label>
            <div className="flex h-9 items-center justify-between rounded-md border border-border/50 bg-muted/40 px-3 font-mono text-xs">
              <span className="font-bold text-foreground">
                {formatRupees(potentialPayout)}
              </span>
              <span className="font-sans text-[10px] text-muted-foreground">
                ({mult}x)
              </span>
            </div>
          </div>
        )}
      </div>

      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          className="h-8.5 border border-border px-3 text-xs"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="h-8.5 gap-1.5 border border-primary px-4 text-xs font-bold"
        >
          Save
        </Button>
      </DialogFooter>
    </form>
  );
}

export interface DashboardRecentMainBidsProps {
  bets: MarketBetWithDetails[];
  isLoading?: boolean;
  onUpdateBet: (updated: MarketBetWithDetails) => void;
  onDeleteBet: (betId: string) => void;
}

export function DashboardRecentMainBids({
  bets,
  isLoading = false,
  onUpdateBet,
  onDeleteBet,
}: DashboardRecentMainBidsProps) {
  const [editingBet, setEditingBet] =
    React.useState<MarketBetWithDetails | null>(null);
  const [deletingBet, setDeletingBet] =
    React.useState<MarketBetWithDetails | null>(null);

  return (
    <>
      <Card className="flex h-[480px] flex-col border-border/70 shadow-2xs">
        <CardHeader className="flex shrink-0 flex-row items-center justify-between border-b border-border/60 px-3.5 py-2.5">
          <CardTitle className="flex items-center gap-1.5 font-heading text-xs font-bold text-foreground sm:text-sm">
            <div className="rounded-md border border-sky-500/20 bg-sky-500/10 p-1 text-sky-600 dark:text-sky-400">
              <IconTicket className="size-3.5" />
            </div>
            <span>Main Market Bids</span>
            <span className="text-[11px] font-normal text-muted-foreground">
              ({bets.length})
            </span>
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/bids" />}
            className="h-6 gap-1 px-2 text-xs font-semibold text-primary hover:text-primary"
          >
            <span>All Bids</span>
            <IconArrowRight className="size-3" />
          </Button>
        </CardHeader>
        <CardContent className="min-h-0 flex-1 divide-y divide-border/60 overflow-y-auto p-0">
          {isLoading ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-xs text-muted-foreground">
              <IconLoader2 className="size-5 animate-spin text-primary" />
              <span>Loading main market bids...</span>
            </div>
          ) : bets.length === 0 ? (
            <div className="flex h-full items-center justify-center p-8 text-center text-xs text-muted-foreground">
              No main market bids recorded for this period.
            </div>
          ) : (
            bets.map((b) => (
              <DashboardRecentBidItem
                key={b.id}
                bet={b}
                onEdit={setEditingBet}
                onDelete={setDeletingBet}
              />
            ))
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(editingBet)}
        onOpenChange={(open) => {
          if (!open) setEditingBet(null);
        }}
      >
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold">Edit Bet</DialogTitle>
          </DialogHeader>
          {editingBet ? (
            <DummyEditBetForm
              key={editingBet.id}
              bet={editingBet}
              onClose={() => setEditingBet(null)}
              onSave={onUpdateBet}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deletingBet)}
        onOpenChange={(open) => {
          if (!open) setDeletingBet(null);
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold">Delete Bet</DialogTitle>
            <DialogDescription className="text-xs">
              Remove bet from dashboard list
            </DialogDescription>
          </DialogHeader>
          {deletingBet ? (
            <div className="space-y-3.5 text-xs">
              <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3">
                <IconAlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                <div className="space-y-1 text-amber-700 dark:text-amber-400">
                  <p className="font-semibold">
                    Delete bet of {formatRupees(deletingBet.amount)} for{" "}
                    {deletingBet.user?.name || "user"}?
                  </p>
                </div>
              </div>
              <DialogFooter className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setDeletingBet(null)}
                  className="h-8 border border-border text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    onDeleteBet(deletingBet.id);
                    setDeletingBet(null);
                  }}
                  className="h-8 text-xs"
                >
                  Delete
                </Button>
              </DialogFooter>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
