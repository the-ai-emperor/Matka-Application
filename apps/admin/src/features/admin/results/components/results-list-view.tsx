"use client";

import * as React from "react";
import { IconRefresh, IconSearch, IconX } from "@tabler/icons-react";
import { useAction } from "next-safe-action/hooks";
import type {
  Market,
  MarketResult,
  ResultsListDateSummary,
} from "@repo/markets/types";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import { cn } from "@repo/ui/lib/utils";
import { getResultsListDateSummaryAction } from "../actions/admin-results.actions";
import { AdminSingleDatePicker } from "./admin-single-date-picker";
import { ResultsMarketTable } from "./results-market-table";

const STATUS_OPTS = [
  { value: "all", label: "All Statuses" },
  { value: "declared", label: "Declared" },
  { value: "pending", label: "Pending" },
] as const;

export interface ResultsListViewProps {
  initialMarkets: Market[];
  initialSummary: ResultsListDateSummary;
  initialDate: string;
}

export function ResultsListView({
  initialMarkets,
  initialSummary,
  initialDate,
}: ResultsListViewProps) {
  const [selectedDate, setSelectedDate] = React.useState<string>(initialDate);
  const [summary, setSummary] =
    React.useState<ResultsListDateSummary>(initialSummary);
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("all");

  const { executeAsync: executeSummary, isExecuting: isSummaryExecuting } =
    useAction(getResultsListDateSummaryAction);

  const loadSummaryForDate = React.useCallback(
    async (dateStr: string) => {
      const res = await executeSummary({ resultDate: dateStr });
      if (res?.data) {
        setSummary(res.data);
      }
    },
    [executeSummary],
  );

  const lastLoadedDateRef = React.useRef<string>(initialDate);
  React.useEffect(() => {
    if (lastLoadedDateRef.current === selectedDate) {
      return;
    }
    lastLoadedDateRef.current = selectedDate;
    void loadSummaryForDate(selectedDate);
  }, [selectedDate, loadSummaryForDate]);

  const resultsMap = React.useMemo(() => {
    const map: Record<string, MarketResult> = {};
    for (const r of summary.results) {
      map[r.marketId] = r;
    }
    return map;
  }, [summary.results]);

  const filteredMarkets = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialMarkets.filter((m) => {
      if (q && !m.name.toLowerCase().includes(q)) return false;
      const isDeclared = Boolean(resultsMap[m.id]);
      if (status === "declared" && !isDeclared) return false;
      if (status === "pending" && isDeclared) return false;
      return true;
    });
  }, [initialMarkets, search, status, resultsMap]);

  const selectedStatusLabel =
    STATUS_OPTS.find((opt) => opt.value === status)?.label ?? "All Statuses";

  return (
    <div className="space-y-4">
      {/* Row 1: Empty on left, date + refresh on extreme right */}
      <div className="flex items-center justify-end gap-2">
        <AdminSingleDatePicker
          date={selectedDate}
          onDateChange={setSelectedDate}
        />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadSummaryForDate(selectedDate)}
          disabled={isSummaryExecuting}
          className="h-9 cursor-pointer gap-1.5 border-border/70 px-3 text-xs font-semibold shadow-2xs"
        >
          <IconRefresh
            className={cn(
              "size-3.5",
              isSummaryExecuting && "animate-spin text-primary",
            )}
          />
          <span className="hidden sm:inline">
            {isSummaryExecuting ? "Refreshing..." : "Refresh"}
          </span>
        </Button>
      </div>

      {/* Row 2: Wide search bar + Status select */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1">
          <IconSearch className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search markets..."
            className="h-9 bg-card pr-8 pl-9 text-xs sm:text-sm"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <IconX className="size-3.5" />
            </button>
          )}
        </div>

        <Select
          value={status}
          onValueChange={(v) => setStatus(v ?? "all")}
        >
          <SelectTrigger className="h-9 w-[150px] bg-card text-xs font-medium capitalize">
            <SelectValue>{selectedStatusLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTS.map((opt) => (
              <SelectItem
                key={opt.value}
                value={opt.value}
                className="text-xs capitalize"
              >
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Row 3: Table options + Table */}
      <ResultsMarketTable
        markets={filteredMarkets}
        resultsMap={resultsMap}
        statsMap={summary.statsMap}
        isLoading={isSummaryExecuting}
      />
    </div>
  );
}
