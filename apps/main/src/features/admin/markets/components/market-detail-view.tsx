"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconAlertCircle,
  IconArrowLeft,
  IconCalendarOff,
  IconClock,
  IconClockCheck,
  IconEdit,
  IconExternalLink,
  IconPower,
  IconRefresh,
  IconTrash,
} from "@tabler/icons-react";
import { useAction } from "next-safe-action/hooks";
import type {
  CreateGameRateInput,
  CreateMarketHolidayInput,
  CreateMarketInput,
} from "@repo/markets/schemas";
import type {
  GameRate,
  GameType,
  MarketDashboardSummary,
} from "@repo/markets/types";
import {
  computeMarketStatus,
  formatResultString,
  getCurrentIstTimeInfo,
  isMarketHolidayOnDate,
  resolveEffectiveRate,
  STANDARD_GAMES,
} from "@repo/markets/utils";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button, buttonVariants } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { cn } from "@repo/ui/lib/utils";
import {
  createGameRateAction,
  deleteGameRateAction,
  updateGameRateAction,
} from "@/features/admin/game-rates/actions/admin-game-rates.actions";
import { GameRateDeleteModal } from "@/features/admin/game-rates/components/game-rate-delete-modal";
import { GameRateModal } from "@/features/admin/game-rates/components/game-rate-modal";
import {
  DateRangePicker,
  getTodayDateRange,
  type DateRange,
} from "@/features/transactions/components/date-range-picker";
import {
  createMarketHolidayAction,
  deleteMarketAction,
  deleteMarketHolidayAction,
  getMarketDashboardSummaryAction,
  updateMarketAction,
} from "../actions/admin-markets.actions";
import { MarketDeleteModal } from "./market-delete-modal";
import { MarketHolidaysModal } from "./market-holidays-modal";
import { MarketModal } from "./market-modal";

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

export interface MarketDetailViewProps {
  marketId: string;
  initialSummary: MarketDashboardSummary | null;
}

export function MarketDetailView({
  marketId,
  initialSummary,
}: MarketDetailViewProps) {
  const router = useRouter();
  const [summary, setSummary] = React.useState<MarketDashboardSummary | null>(
    initialSummary,
  );
  const [dateRange, setDateRange] =
    React.useState<DateRange>(getTodayDateRange);

  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [isHolidaysOpen, setIsHolidaysOpen] = React.useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [editingRate, setEditingRate] = React.useState<GameRate | null>(null);
  const [targetGameType, setTargetGameType] = React.useState<
    GameType | undefined
  >(undefined);
  const [isRateModalOpen, setIsRateModalOpen] = React.useState(false);
  const [deletingRate, setDeletingRate] = React.useState<GameRate | null>(null);

  const { executeAsync: executeSummary, isExecuting: isSummaryLoading } =
    useAction(getMarketDashboardSummaryAction);
  const updateMarketAct = useAction(updateMarketAction);
  const deleteMarketAct = useAction(deleteMarketAction);
  const createHolidayAct = useAction(createMarketHolidayAction);
  const deleteHolidayAct = useAction(deleteMarketHolidayAction);
  const createRateAct = useAction(createGameRateAction);
  const updateRateAct = useAction(updateGameRateAction);
  const deleteRateAct = useAction(deleteGameRateAction);

  const loadSummary = React.useCallback(async () => {
    const res = await executeSummary({
      marketId,
      dateFrom: dateRange.from,
      dateTo: dateRange.to,
    });
    if (res?.data !== undefined) {
      setSummary(res.data);
    }
  }, [executeSummary, marketId, dateRange.from, dateRange.to]);

  const initialKeyRef = React.useRef<string | null>(
    initialSummary
      ? JSON.stringify({
          from: dateRange.from ?? null,
          to: dateRange.to ?? null,
        })
      : null,
  );

  React.useEffect(() => {
    const key = JSON.stringify({
      from: dateRange.from ?? null,
      to: dateRange.to ?? null,
    });
    if (initialKeyRef.current === key) return;
    initialKeyRef.current = key;
    void loadSummary();
  }, [dateRange.from, dateRange.to, loadSummary]);

  if (!summary) {
    return (
      <div className="space-y-4">
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href="/admin/markets" />}
          className="h-8 gap-1.5 text-xs"
        >
          <IconArrowLeft className="size-3.5" />
          <span>Back</span>
        </Button>

        <div className="space-y-3 rounded-xl border border-dashed border-border bg-card/50 p-12 text-center">
          <IconAlertCircle className="mx-auto size-8 text-muted-foreground" />
          <p className="text-sm font-semibold text-foreground">
            Market Not Found
          </p>
          <Link
            href="/admin/markets"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Return to Markets List
          </Link>
        </div>
      </div>
    );
  }

  const { market, holidays, allMarkets, rates, todayResult, kpis } = summary;
  const status = computeMarketStatus(market, holidays, todayResult);
  const { dateStr: todayIst } = getCurrentIstTimeInfo();
  const activeDateForHoliday =
    dateRange.from && dateRange.to && dateRange.from === dateRange.to
      ? dateRange.from
      : todayIst;
  const holidayCheck = isMarketHolidayOnDate(
    market,
    activeDateForHoliday,
    holidays,
  );
  const weeklyHolidaysText =
    market.weeklyHolidays && market.weeklyHolidays.length > 0
      ? market.weeklyHolidays.map((d) => d.slice(0, 3)).join(", ")
      : "None";

  const canPlaceBet =
    status.status === "running" ||
    status.status === "opened" ||
    status.status === "open";
  const runningBadgeLabel =
    status.status === "running"
      ? "Running · Open & Close"
      : status.status === "opened" || status.status === "open"
        ? "Running · Close Only"
        : status.status === "holiday"
          ? "Holiday · No Betting"
          : status.status === "inactive"
            ? "Inactive · No Betting"
            : "Closed · No Betting";

  const nextTimeLabel =
    status.status === "running"
      ? `Open · ${status.formattedOpenTime}`
      : status.status === "opened" || status.status === "open"
        ? `Close · ${status.formattedCloseTime}`
        : `Next Open · ${status.formattedOpenTime}`;

  const isDeclared = Boolean(
    todayResult &&
    (todayResult.halfResultAt ||
      todayResult.fullResultAt ||
      todayResult.openPanna),
  );
  const displayResult = isDeclared ? formatResultString(todayResult) : null;
  const isProfit = kpis.netProfit >= 0;

  const isEffectiveHoliday = holidayCheck.isHoliday || status.isTodayHoliday;
  const holidayReasonText =
    holidayCheck.holidayReason || status.holidayReason || "—";

  const handleToggleStatus = async () => {
    const res = await updateMarketAct.executeAsync({
      id: market.id,
      isActive: !market.isActive,
    });
    if (res?.data) {
      await loadSummary();
    }
  };

  const handleToggleImmediateHoliday = async () => {
    const res = await updateMarketAct.executeAsync({
      id: market.id,
      isHoliday: !market.isHoliday,
    });
    if (res?.data) {
      await loadSummary();
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Bar: Back + Market Name on left, Date Selector + Refresh on extreme right */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/admin/markets" />}
            className="h-8 shrink-0 gap-1.5 border border-border text-xs"
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Button>
          <h1
            className={cn(
              "truncate font-heading text-lg font-bold tracking-tight sm:text-xl",
              market.isActive
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400",
            )}
          >
            {market.name}
          </h1>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <DateRangePicker
            value={dateRange}
            onChange={setDateRange}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadSummary()}
            disabled={isSummaryLoading}
            title="Refresh"
            aria-label="Refresh"
            className="h-8 cursor-pointer gap-1.5 border-border/70 px-2.5 text-xs font-semibold shadow-2xs"
          >
            <IconRefresh
              className={cn(
                "size-3.5",
                isSummaryLoading && "animate-spin text-primary",
              )}
            />
            <span className="hidden sm:inline">
              {isSummaryLoading ? "Refreshing..." : "Refresh"}
            </span>
          </Button>
        </div>
      </div>

      {/* Wide Box: Running Status, Next Time, Result, Profit/Loss */}
      <Card
        className={cn(
          "border-border/80 bg-card shadow-xs transition-opacity",
          isSummaryLoading && "opacity-75",
        )}
        size="sm"
      >
        <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="space-y-1">
            <span className="block text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
              Running
            </span>
            <Badge
              variant="outline"
              className={cn(
                "text-[11px] font-bold",
                canPlaceBet
                  ? status.status === "running"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                    : "border-amber-500/30 bg-amber-500/10 text-amber-500"
                  : "border-rose-500/30 bg-rose-500/10 text-rose-500",
              )}
            >
              {runningBadgeLabel}
            </Badge>
          </div>

          <div className="space-y-1">
            <span className="block text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
              Next Time
            </span>
            <span className="block font-mono text-sm font-bold text-foreground">
              {nextTimeLabel}
            </span>
          </div>

          <div className="space-y-1">
            <span className="block text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
              Result
            </span>
            {isDeclared && todayResult ? (
              <Link
                href={`/admin/results/${encodeURIComponent(todayResult.id)}`}
                className="inline-flex items-center gap-1 font-mono text-sm font-bold text-primary hover:underline"
              >
                <span>{displayResult}</span>
                <IconExternalLink className="size-3 opacity-70" />
              </Link>
            ) : (
              <Link
                href={`/admin/declare-result?marketId=${encodeURIComponent(market.id)}&date=${encodeURIComponent(activeDateForHoliday)}`}
                className="inline-flex items-center gap-1 font-mono text-sm font-semibold text-amber-500 hover:underline"
              >
                <span>Not Declared</span>
                <IconExternalLink className="size-3 opacity-70" />
              </Link>
            )}
          </div>

          <div className="space-y-1">
            <span className="block text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
              Profit / Loss
            </span>
            <span
              className={cn(
                "block font-mono text-base font-bold",
                isProfit ? "text-emerald-500" : "text-rose-500",
              )}
            >
              {isProfit ? "+" : "-"}₹
              {Math.abs(kpis.netProfit).toLocaleString("en-IN")}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* 2 Left-Right Detail Boxes */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left Box: All Market Info + Status / Holiday / Edit Actions */}
        <Card className="flex min-w-0 flex-col justify-between border-border/80 shadow-xs">
          <CardHeader className="border-b border-border/40 pb-2.5">
            <CardTitle className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
              Market Information
            </CardTitle>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-3 text-xs">
            <div className="divide-y divide-border/30">
              <div className="flex items-center justify-between gap-3 py-2 first:pt-0">
                <span className="shrink-0 text-muted-foreground">
                  Market Name
                </span>
                <span className="truncate font-semibold text-foreground">
                  {market.name}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">
                  Open - Close Time
                </span>
                <span className="font-mono font-semibold text-foreground">
                  {status.formattedOpenTime} - {status.formattedCloseTime}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">Status</span>
                <div className="flex items-center gap-1.5">
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] font-semibold",
                      market.isActive
                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                        : "border-rose-500/20 bg-rose-500/10 text-rose-500",
                    )}
                  >
                    {market.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">
                  Total Inflow
                </span>
                <span className="font-mono font-bold text-foreground">
                  ₹{kpis.totalInflow.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">Payout</span>
                <span className="font-mono font-bold text-rose-500">
                  ₹{kpis.totalPayout.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">
                  Bid Count (W / L / P)
                </span>
                <div className="flex items-center gap-1.5 font-mono font-semibold">
                  <span className="text-foreground">{kpis.totalBets}</span>
                  <span className="text-muted-foreground">·</span>
                  <span className="text-emerald-500">{kpis.wonCount}W</span>
                  <span className="text-rose-500">{kpis.lostCount}L</span>
                  <span className="text-amber-500">{kpis.pendingCount}P</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">Holiday</span>
                <div className="flex items-center gap-1.5">
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] font-semibold",
                      isEffectiveHoliday
                        ? "border-rose-500/25 bg-rose-500/10 text-rose-500"
                        : "border-border text-muted-foreground",
                    )}
                  >
                    {isEffectiveHoliday ? "Holiday" : "No Holiday"}
                  </Badge>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    (Off: {weeklyHolidaysText})
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="shrink-0 text-muted-foreground">
                  Holiday Reason
                </span>
                <span className="truncate font-medium text-foreground">
                  {holidayReasonText}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border/40 pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={updateMarketAct.isExecuting}
                onClick={() => void handleToggleStatus()}
                className={cn(
                  "h-8 cursor-pointer gap-1.5 border text-xs font-semibold",
                  market.isActive
                    ? "border-amber-500/30 text-amber-600 hover:bg-amber-500/10 dark:text-amber-400"
                    : "border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400",
                )}
              >
                <IconPower className="size-3.5" />
                <span>{market.isActive ? "Deactivate" : "Activate"}</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={updateMarketAct.isExecuting}
                onClick={() => void handleToggleImmediateHoliday()}
                className={cn(
                  "h-8 cursor-pointer gap-1.5 border text-xs font-semibold",
                  market.isHoliday
                    ? "border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400"
                    : "border-rose-500/30 text-rose-600 hover:bg-rose-500/10 dark:text-rose-400",
                )}
              >
                <IconCalendarOff className="size-3.5" />
                <span>
                  {market.isHoliday ? "End Holiday" : "Immediate Holiday"}
                </span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEditOpen(true)}
                className="h-8 cursor-pointer gap-1.5 border border-border text-xs font-semibold"
              >
                <IconEdit className="size-3.5 text-primary" />
                <span>Edit Market</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Right Box: Timeline + Delete Market */}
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
                  <IconClock className="size-3.5" />
                  Created At
                </span>
                <div className="text-right">
                  <span className="block font-mono font-medium text-foreground">
                    {formatIsoTimestamp(market.createdAt)}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {formatDurationSince(market.createdAt)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <IconClock className="size-3.5" />
                  Last Updated
                </span>
                <div className="text-right">
                  <span className="block font-mono font-medium text-foreground">
                    {formatIsoTimestamp(market.updatedAt)}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {formatDurationSince(market.updatedAt)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <IconClock className="size-3.5 text-amber-500" />
                  Half Result Declared
                </span>
                <div className="text-right">
                  <span className="block font-mono font-medium text-foreground">
                    {formatIsoTimestamp(todayResult?.halfResultAt)}
                  </span>
                  {todayResult?.halfResultAt && (
                    <span className="text-[11px] text-muted-foreground">
                      {formatDurationSince(todayResult.halfResultAt)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <IconClockCheck className="size-3.5 text-emerald-500" />
                  Full Result Declared
                </span>
                <div className="text-right">
                  <span className="block font-mono font-medium text-foreground">
                    {formatIsoTimestamp(todayResult?.fullResultAt)}
                  </span>
                  {todayResult?.fullResultAt && (
                    <span className="text-[11px] text-muted-foreground">
                      {formatDurationSince(todayResult.fullResultAt)}
                    </span>
                  )}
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
                <span>Delete Market</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Market Game Rates (unchanged) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Market Game Rates
          </h3>
          <Link
            href="/admin/game-rates"
            className={cn(
              buttonVariants({ variant: "ghost", size: "xs" }),
              "gap-1 text-xs text-primary",
            )}
          >
            <span>All Rates</span>
            <IconExternalLink className="size-3" />
          </Link>
        </div>

        <div className="overflow-x-auto rounded-xl border border-border/70 bg-card shadow-xs">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-border/50 bg-muted/40 font-semibold text-muted-foreground">
              <tr>
                <th className="px-3 py-2.5">Game Type</th>
                <th className="px-3 py-2.5">Rate Type</th>
                <th className="px-3 py-2.5">Payout</th>
                <th className="px-3 py-2.5">Multiplier</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {STANDARD_GAMES.map((game) => {
                const effective = resolveEffectiveRate(
                  rates,
                  game.type,
                  market.id,
                );
                const customRate =
                  rates.find(
                    (r) =>
                      r.isActive &&
                      !r.isDeleted &&
                      r.marketId === market.id &&
                      r.gameType === game.type,
                  ) ?? null;
                const isCustom =
                  effective.source === "market" && customRate !== null;
                const isDefault = effective.source === "default";

                return (
                  <tr
                    key={game.type}
                    className="transition-colors hover:bg-muted/20"
                  >
                    <td className="px-3 py-2">
                      <span className="font-semibold text-foreground">
                        {game.name}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] font-semibold",
                          isCustom
                            ? "border-purple-500/20 bg-purple-500/10 text-purple-400"
                            : isDefault
                              ? "border-blue-500/20 bg-blue-500/10 text-blue-400"
                              : "border-border/40 bg-muted text-muted-foreground",
                        )}
                      >
                        {isCustom
                          ? "Custom Rate"
                          : isDefault
                            ? "Default Rate"
                            : "Standard"}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 font-mono font-medium text-foreground">
                      ₹{effective.baseValue} ➔ ₹{effective.rateValue}
                    </td>
                    <td className="px-3 py-2 font-mono font-bold text-primary">
                      {effective.multiplier}x
                    </td>
                    <td className="px-3 py-2 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => {
                            setEditingRate(isCustom ? customRate : null);
                            setTargetGameType(game.type);
                            setIsRateModalOpen(true);
                          }}
                          className="h-7 cursor-pointer gap-1 px-2 text-xs font-semibold text-muted-foreground shadow-2xs hover:text-foreground"
                        >
                          <IconEdit className="size-3 text-primary" />
                          <span>Edit</span>
                        </Button>

                        {isCustom && customRate && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            onClick={() => setDeletingRate(customRate)}
                            className="h-7 cursor-pointer gap-1 px-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                          >
                            <IconTrash className="size-3" />
                            <span>Delete</span>
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <MarketModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        market={market}
        onManageHolidays={() => {
          setIsEditOpen(false);
          setIsHolidaysOpen(true);
        }}
        onSave={async (data: CreateMarketInput) => {
          const res = await updateMarketAct.executeAsync({
            id: market.id,
            ...data,
          });
          if (res?.data) {
            await loadSummary();
          }
        }}
        isPending={updateMarketAct.isExecuting}
      />

      <MarketHolidaysModal
        isOpen={isHolidaysOpen}
        onClose={() => setIsHolidaysOpen(false)}
        market={market}
        holidays={holidays}
        onCreateHoliday={async (data: CreateMarketHolidayInput) => {
          const res = await createHolidayAct.executeAsync(data);
          if (res?.data) {
            await loadSummary();
          }
        }}
        onDeleteHoliday={async (id: string) => {
          const res = await deleteHolidayAct.executeAsync({ id });
          if (res?.data !== undefined) {
            await loadSummary();
          }
        }}
        isPending={
          createHolidayAct.isExecuting || deleteHolidayAct.isExecuting
        }
      />

      <MarketDeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        market={market}
        onConfirm={async (id) => {
          await deleteMarketAct.executeAsync({ id });
          router.replace("/admin/markets");
        }}
        isPending={deleteMarketAct.isExecuting}
      />

      <GameRateModal
        isOpen={isRateModalOpen}
        onClose={() => {
          setIsRateModalOpen(false);
          setEditingRate(null);
          setTargetGameType(undefined);
        }}
        rate={editingRate}
        existingRates={rates}
        markets={allMarkets}
        defaultMarketId={market.id}
        defaultGameType={targetGameType}
        onSave={async (data: CreateGameRateInput) => {
          if (editingRate) {
            await updateRateAct.executeAsync({ id: editingRate.id, ...data });
          } else {
            await createRateAct.executeAsync({ ...data, marketId: market.id });
          }
          await loadSummary();
        }}
        isPending={createRateAct.isExecuting || updateRateAct.isExecuting}
      />

      <GameRateDeleteModal
        isOpen={Boolean(deletingRate)}
        onClose={() => setDeletingRate(null)}
        rate={deletingRate}
        onConfirm={async (id) => {
          await deleteRateAct.executeAsync({ id });
          await loadSummary();
        }}
        isPending={deleteRateAct.isExecuting}
      />
    </div>
  );
}
