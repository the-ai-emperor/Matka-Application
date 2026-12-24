"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApiAction as useAction } from "@/lib/api-client";
import {
  IconAlertCircle,
  IconArrowLeft,
  IconCalendar,
  IconCheck,
  IconClock,
  IconCopy,
  IconEdit,
  IconPower,
  IconRefresh,
  IconStar,
  IconTrash,
} from "@tabler/icons-react";
import type { GameRate, Market } from "@repo/markets/types";
import {
  formatIndianNumber,
  getEffectiveMultiplier,
} from "@repo/markets/utils";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { cn } from "@repo/ui/lib/utils";
import {
  deleteGameRateAction,
  getGameRateDetailsAction,
  updateGameRateAction,
} from "../actions/admin-game-rates.actions";
import { GameRateDeleteModal } from "./game-rate-delete-modal";
import { GameRateModal } from "./game-rate-modal";

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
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

export interface GameRateDetailViewProps {
  rateId: string;
  initialRate?: GameRate | null;
  initialMarkets?: Market[];
}

export function GameRateDetailView({
  rateId,
  initialRate = null,
  initialMarkets = [],
}: GameRateDetailViewProps) {
  const router = useRouter();
  const [rate, setRate] = React.useState<GameRate | null>(initialRate);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);

  const getAction = useAction(getGameRateDetailsAction);
  const updateAction = useAction(updateGameRateAction);
  const deleteAction = useAction(deleteGameRateAction);

  const backHref = "/game-rates";

  const handleRefresh = async () => {
    setErrorMsg(null);
    const res = await getAction.executeAsync({ id: rateId });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    if (res?.data !== undefined) {
      setRate(res.data);
    }
  };

  const handleCopyId = (id: string) => {
    void navigator.clipboard.writeText(id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (errorMsg || !rate) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href={backHref} />}
            className="h-8 gap-1.5 text-xs"
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Button>
        </div>

        <div className="space-y-2 rounded-xl border border-destructive/20 bg-destructive/5 p-8 text-center">
          <IconAlertCircle className="mx-auto size-6 text-destructive" />
          <p className="text-sm font-semibold text-foreground">
            Game Rate Not Found
          </p>
          <p className="text-xs text-muted-foreground">
            {errorMsg || `No game rate found with ID ${rateId}`}
          </p>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href={backHref} />}
            className="mt-2 text-xs"
          >
            Back to Game Rates
          </Button>
        </div>
      </div>
    );
  }

  const scopeTitle = rate.marketName || "Global";
  const multiplier = getEffectiveMultiplier(rate.baseValue, rate.rateValue);

  return (
    <div className="min-w-0 space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            className="h-8 shrink-0 gap-1.5 text-xs"
            nativeButton={false}
            render={<Link href={backHref} />}
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Button>

          <h1
            className={cn(
              "truncate font-heading text-base font-bold tracking-tight sm:text-xl",
              rate.isActive
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400",
            )}
          >
            {scopeTitle}
          </h1>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void handleRefresh()}
          disabled={getAction.isExecuting}
          className="h-8 shrink-0 gap-1.5 border-border/70 px-2.5 text-xs font-semibold shadow-2xs"
          aria-label="Refresh"
          title="Refresh"
        >
          <IconRefresh
            className={cn(
              "size-3.5",
              getAction.isExecuting && "animate-spin text-primary",
            )}
          />
          <span className="hidden sm:inline">
            {getAction.isExecuting ? "Refreshing..." : "Refresh"}
          </span>
        </Button>
      </div>

      {/* Overview Wide Box (No Badges) */}
      <Card className="border-border/80 shadow-xs">
        <CardHeader className="border-b border-border/40 pb-3">
          <CardTitle className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Game Rate Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 pt-3.5 text-xs sm:grid-cols-4">
          <div>
            <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
              Game Name
            </span>
            <p className="mt-1 text-sm font-bold text-foreground">
              {rate.gameName}
            </p>
          </div>

          <div>
            <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
              Market Scope
            </span>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {scopeTitle}
            </p>
          </div>

          <div>
            <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
              Payout Ratio
            </span>
            <p className="mt-1 font-mono text-sm font-bold text-primary">
              ₹{formatIndianNumber(rate.baseValue)} → ₹
              {formatIndianNumber(rate.rateValue)}
            </p>
          </div>

          <div>
            <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
              Multiplier
            </span>
            <p className="mt-1 font-mono text-sm font-bold text-emerald-500">
              {multiplier}x
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Details & Timeline History */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Details Box (Auth Profile Details Style) */}
        <Card className="flex min-w-0 flex-col justify-between border-border/80 shadow-xs">
          <CardHeader className="border-b border-border/40 pb-3">
            <CardTitle className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
              Game Rate Details
            </CardTitle>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-3.5 text-xs">
            <div className="space-y-4">
              <div className="min-w-0">
                <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                  Rate ID
                </span>
                <div className="mt-1 flex min-w-0 items-center gap-2">
                  <code className="min-w-0 flex-1 truncate rounded-md bg-muted px-2 py-1 font-mono text-xs font-semibold text-foreground">
                    {rate.id}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    onClick={() => handleCopyId(rate.id)}
                    className="shrink-0"
                    title="Copy Rate ID"
                  >
                    {copied ? (
                      <IconCheck className="size-3.5 text-emerald-500" />
                    ) : (
                      <IconCopy className="size-3.5" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-border/40 pt-3 sm:grid-cols-2">
                <div>
                  <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                    Game Name
                  </span>
                  <p className="mt-1 font-semibold text-foreground">
                    {rate.gameName}
                  </p>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                    Game Type
                  </span>
                  <p className="mt-1 font-mono font-semibold text-foreground">
                    {rate.gameType}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-border/40 pt-3 sm:grid-cols-2">
                <div>
                  <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                    Base Value
                  </span>
                  <p className="mt-1 font-mono font-bold text-foreground">
                    ₹{formatIndianNumber(rate.baseValue)}
                  </p>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                    Rate Value
                  </span>
                  <p className="mt-1 font-mono font-bold text-primary">
                    ₹{formatIndianNumber(rate.rateValue)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-border/40 pt-3 sm:grid-cols-2">
                <div>
                  <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                    Target Market
                  </span>
                  <p className="mt-1 font-semibold text-foreground">
                    {rate.marketName ?? "Global (All Markets)"}
                  </p>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                    Effective Multiplier
                  </span>
                  <p className="mt-1 font-mono font-bold text-emerald-500">
                    {multiplier}x
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-border/40 pt-3 sm:grid-cols-2">
                <div>
                  <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                    Active Status
                  </span>
                  <p
                    className={cn(
                      "mt-1 font-semibold",
                      rate.isActive ? "text-emerald-500" : "text-rose-500",
                    )}
                  >
                    {rate.isActive ? "Active" : "Inactive"}
                  </p>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                    Featured
                  </span>
                  <p
                    className={cn(
                      "mt-1 font-semibold",
                      rate.isFeatured
                        ? "text-amber-500"
                        : "text-muted-foreground",
                    )}
                  >
                    {rate.isFeatured ? "Featured" : "Standard"}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-border/40 pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEditOpen(true)}
                className="h-8 gap-1.5 text-xs font-semibold"
              >
                <IconEdit className="size-3.5" />
                <span>Edit Rate</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={updateAction.isExecuting}
                onClick={async () => {
                  const next = !rate.isActive;
                  setRate((prev) =>
                    prev ? { ...prev, isActive: next } : prev,
                  );
                  const res = await updateAction.executeAsync({
                    id: rate.id,
                    isActive: next,
                  });
                  if (res?.data) setRate(res.data);
                }}
                className={cn(
                  "h-8 gap-1.5 text-xs font-semibold",
                  rate.isActive
                    ? "text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
                    : "text-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-500",
                )}
              >
                <IconPower className="size-3.5" />
                <span>{rate.isActive ? "Deactivate" : "Activate"}</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={updateAction.isExecuting}
                onClick={async () => {
                  const next = !rate.isFeatured;
                  setRate((prev) =>
                    prev ? { ...prev, isFeatured: next } : prev,
                  );
                  const res = await updateAction.executeAsync({
                    id: rate.id,
                    isFeatured: next,
                  });
                  if (res?.data) setRate(res.data);
                }}
                className={cn(
                  "h-8 gap-1.5 text-xs font-semibold",
                  rate.isFeatured
                    ? "text-muted-foreground hover:text-foreground"
                    : "text-amber-500 hover:bg-amber-500/10 hover:text-amber-500",
                )}
              >
                <IconStar className="size-3.5" />
                <span>
                  {rate.isFeatured ? "Remove Featured" : "Mark Featured"}
                </span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Timeline History & Delete Box */}
        <Card className="flex min-w-0 flex-col justify-between border-border/80 shadow-xs">
          <CardHeader className="border-b border-border/40 pb-3">
            <CardTitle className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
              Timeline History
            </CardTitle>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-3.5 text-xs">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-muted/40 p-2.5">
                <span className="flex items-center gap-1.5 font-semibold text-foreground">
                  <IconCalendar className="size-3.5 shrink-0 text-muted-foreground" />
                  Added At
                </span>
                <div className="text-right">
                  <p className="font-mono font-semibold text-foreground">
                    {dateTimeFormatter.format(new Date(rate.createdAt))}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {formatDurationSince(rate.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-muted/40 p-2.5">
                <span className="flex items-center gap-1.5 font-semibold text-foreground">
                  <IconClock className="size-3.5 shrink-0 text-muted-foreground" />
                  Last Modified
                </span>
                <div className="text-right">
                  <p className="font-mono font-semibold text-foreground">
                    {dateTimeFormatter.format(new Date(rate.updatedAt))}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {formatDurationSince(rate.updatedAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-muted/40 p-2.5">
                <span className="font-semibold text-foreground">
                  Last Edited
                </span>
                <span className="font-mono font-bold text-primary">
                  {formatDurationSince(rate.updatedAt)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-border/40 pt-3">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => setIsDeleteOpen(true)}
                className="h-8 gap-1.5 border-destructive/30 text-xs font-semibold"
              >
                <IconTrash className="size-3.5" />
                <span>Delete Rate</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <GameRateModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        rate={rate}
        existingRates={[]}
        markets={initialMarkets}
        onSave={async (input) => {
          const res = await updateAction.executeAsync({
            id: rate.id,
            ...input,
          });
          if (res?.serverError?.message) {
            throw new Error(res.serverError.message);
          }
          if (res?.data) {
            setRate(res.data);
          }
          setIsEditOpen(false);
        }}
        isPending={updateAction.isExecuting}
      />

      <GameRateDeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        rate={rate}
        onConfirm={async (id) => {
          const res = await deleteAction.executeAsync({ id });
          if (res?.serverError?.message) {
            setErrorMsg(res.serverError.message);
            return;
          }
          router.push(backHref);
        }}
        isPending={deleteAction.isExecuting}
      />
    </div>
  );
}
