"use client";

import * as React from "react";
import { IconAward, IconSearch, IconTrophy, IconX } from "@tabler/icons-react";
import { useApiAction as useAction } from "@/lib/api-client";
import type {
  GameType,
  ListBetsResult,
  MarketBetWithDetails,
} from "@repo/markets/types";
import { formatRupees } from "@repo/transactions/utils";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import {
  DateRangePicker,
  type DateRange,
} from "@repo/common/components/date-range-picker";
import { listUserBetsAction } from "@/features/market/actions/market-bets.actions";
import { UserBidCard } from "./user-bid-card";

const GAME_TYPE_OPTIONS: { value: GameType | "all"; label: string }[] = [
  { value: "all", label: "All Games" },
  { value: "single_ank", label: "Single Ank" },
  { value: "jodi", label: "Jodi" },
  { value: "single_panna", label: "Single Panna" },
  { value: "double_panna", label: "Double Panna" },
  { value: "triple_panna", label: "Triple Panna" },
  { value: "half_sangam", label: "Half Sangam" },
  { value: "full_sangam", label: "Full Sangam" },
];

export interface WinningHistoryViewProps {
  initialData: ListBetsResult | null;
}

export function WinningHistoryView({ initialData }: WinningHistoryViewProps) {
  const [bets, setBets] = React.useState<MarketBetWithDetails[]>(
    initialData?.bets ?? [],
  );
  const [total, setTotal] = React.useState<number>(initialData?.total ?? 0);
  const [totalWin, setTotalWin] = React.useState<number>(
    initialData?.stats.totalWin ?? 0,
  );
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const [dateRange, setDateRange] = React.useState<DateRange>({});
  const [gameType, setGameType] = React.useState<GameType | "all">("all");
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const limit = 30;

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const { executeAsync: executeList, isExecuting: isLoading } =
    useAction(listUserBetsAction);

  const loadWinningBets = React.useCallback(async () => {
    setErrorMsg(null);
    const res = await executeList({
      winStatus: "win",
      gameType,
      dateFrom: dateRange.from,
      dateTo: dateRange.to,
      search: debouncedSearch.trim() || undefined,
      sortBy: "updated_at",
      sortOrder: "desc",
      page,
      limit,
    });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    if (res?.data) {
      setBets(res.data.bets);
      setTotal(res.data.total);
      setTotalWin(res.data.stats.totalWin);
    }
  }, [
    executeList,
    gameType,
    dateRange.from,
    dateRange.to,
    debouncedSearch,
    page,
  ]);

  const queryKey = JSON.stringify({
    gameType,
    from: dateRange.from ?? null,
    to: dateRange.to ?? null,
    search: debouncedSearch.trim(),
    page,
  });
  const lastQueryKeyRef = React.useRef<string | null>(
    initialData ? queryKey : null,
  );

  React.useEffect(() => {
    if (lastQueryKeyRef.current === queryKey) {
      lastQueryKeyRef.current = null;
      return;
    }
    void loadWinningBets();
  }, [queryKey, loadWinningBets]);

  const selectedGameLabel =
    GAME_TYPE_OPTIONS.find((opt) => opt.value === gameType)?.label ??
    "All Games";
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-3 pb-6">
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-card p-3 shadow-2xs sm:p-3.5">
        <div className="space-y-0.5">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-500/90">
            <IconAward className="size-4 shrink-0 text-emerald-500" />
            Total Winnings
          </span>
          <p className="font-mono text-2xl font-black tracking-tight text-emerald-400 sm:text-3xl">
            {formatRupees(totalWin)}
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="grid grid-cols-2 gap-2">
          <Select
            value={gameType}
            onValueChange={(val) => {
              setGameType(val as GameType | "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="h-8.5 w-full text-xs sm:h-9">
              <SelectValue>{selectedGameLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {GAME_TYPE_OPTIONS.map((opt) => (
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

          <DateRangePicker
            value={dateRange}
            onChange={(range) => {
              setDateRange(range);
              setPage(1);
            }}
            className="h-8.5 w-full sm:h-9"
          />
        </div>

        <div className="relative">
          <IconSearch className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by market or number..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-8.5 rounded-xl pr-8 pl-8.5 text-xs font-medium sm:h-9"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <IconX className="size-3.5" />
            </button>
          )}
        </div>

        {isLoading && bets.length === 0 ? (
          <div className="space-y-2 py-1">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-xl border border-border/50 bg-card"
              />
            ))}
          </div>
        ) : errorMsg ? (
          <div className="rounded-xl bg-destructive/10 p-4 text-center text-xs font-semibold text-destructive">
            {errorMsg}
          </div>
        ) : bets.length === 0 ? (
          <div className="space-y-1.5 rounded-xl border border-border/70 bg-card p-6 text-center">
            <div className="mx-auto flex size-9 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
              <IconTrophy className="size-4" />
            </div>
            <p className="text-xs font-bold text-foreground">
              No Winning Bets Found
            </p>
            <p className="mx-auto max-w-xs text-[11px] text-muted-foreground">
              No winning slips match your active game, date, or search filter.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {bets.map((bet) => (
              <UserBidCard
                key={bet.id}
                bet={bet}
              />
            ))}

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-1.5 text-xs text-muted-foreground">
                <span className="text-[11px] font-semibold">
                  Page {page} of {totalPages}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="h-7 cursor-pointer px-2.5 text-xs font-bold"
                  >
                    Prev
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="h-7 cursor-pointer px-2.5 text-xs font-bold"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
