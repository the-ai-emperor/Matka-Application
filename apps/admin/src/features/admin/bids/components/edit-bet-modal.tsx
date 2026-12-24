"use client";

import * as React from "react";
import { IconAlertCircle, IconLoader2 } from "@tabler/icons-react";
import { useApiAction as useAction } from "@/lib/api-client";
import type {
  BetSession,
  MarketBetWithDetails,
  WinningStatus,
} from "@repo/markets/types";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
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
import { updateAdminBetAction } from "../actions/admin-bids.actions";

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

export interface EditBetModalProps {
  bet: MarketBetWithDetails | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: (updated: MarketBetWithDetails) => void;
}

export function EditBetModal({
  bet,
  isOpen,
  onClose,
  onUpdated,
}: EditBetModalProps) {
  const { executeAsync, isExecuting } = useAction(updateAdminBetAction);

  const [amountRupees, setAmountRupees] = React.useState<number>(10);
  const [session, setSession] = React.useState<BetSession | "none">("none");
  const [primaryOption, setPrimaryOption] = React.useState<string>("");
  const [secondaryOption, setSecondaryOption] = React.useState<string>("");
  const [winStatus, setWinStatus] = React.useState<WinningStatus>("pending");
  const [winRupees, setWinRupees] = React.useState<number>(0);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!bet) return;
    setAmountRupees(bet.amount);
    setSession(bet.session ?? "none");
    setPrimaryOption(bet.primaryOption);
    setSecondaryOption(bet.secondaryOption || "");
    setWinStatus(bet.winStatus);
    const mult = bet.rateMultiplier || 1;
    setWinRupees(
      bet.winAmount > 0 ? bet.winAmount : Math.round(bet.amount * mult),
    );
    setError(null);
  }, [bet]);

  if (!bet) return null;

  const mult = bet.rateMultiplier || 1;
  const potentialPayout = Math.round(amountRupees * mult);

  const selectedSessionLabel =
    SESSION_OPTS.find((o) => o.value === session)?.label ?? "No Session";
  const selectedStatusLabel =
    STATUS_OPTS.find((o) => o.value === winStatus)?.label ?? "Pending";

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amountRupees <= 0) {
      setError("Stake amount must be greater than ₹0");
      return;
    }
    if (!primaryOption.trim()) {
      setError("Primary number cannot be empty");
      return;
    }

    setError(null);
    const res = await executeAsync({
      id: bet.id,
      amount: Math.round(amountRupees),
      session: session === "none" ? null : session,
      primaryOption: primaryOption.trim(),
      secondaryOption: secondaryOption.trim() || null,
      winStatus,
      winAmount: winStatus === "win" ? Math.round(winRupees) : 0,
    });

    if (res?.serverError?.message) {
      setError(res.serverError.message);
      return;
    }

    if (res?.data) {
      onUpdated(res.data);
      onClose();
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold">Edit Bet</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={(e) => void handleSave(e)}
          className="space-y-3.5"
        >
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive">
              <IconAlertCircle className="size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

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
                  <button
                    type="button"
                    onClick={() => setWinRupees(potentialPayout)}
                    className="cursor-pointer text-[10px] font-medium text-primary hover:underline"
                  >
                    Auto ({mult}x)
                  </button>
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
                    ₹{potentialPayout.toLocaleString("en-IN")}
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
              disabled={isExecuting}
              className="h-8.5 gap-1.5 border border-primary px-4 text-xs font-bold"
            >
              {isExecuting && <IconLoader2 className="size-3.5 animate-spin" />}
              <span>{isExecuting ? "Saving..." : "Save"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
