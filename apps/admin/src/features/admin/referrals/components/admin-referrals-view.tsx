"use client";

import * as React from "react";
import { useApiAction as useAction } from "@/lib/api-client";
import {
  IconRefresh,
  IconRotate2,
  IconSearch,
  IconX,
} from "@tabler/icons-react";
import type { AdminListReferralsInput } from "@repo/referrals/schemas";
import type { AdminReferralsListResult } from "@repo/referrals/types";
import type { DateRange } from "@repo/referrals/utils";
import { DataTablePagination } from "@repo/ui/components/data-table";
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
import { cn } from "@repo/ui/lib/utils";
import { listReferralsAction } from "../actions/admin-referrals.actions";
import { AdminReferralsKPI } from "./admin-referrals-kpi";
import { AdminReferralsTable } from "./admin-referrals-table";
import { DateRangePicker } from "./date-range-picker";

const STATUS_OPTIONS = [
  { label: "All Statuses", value: "all" },
  { label: "Registered", value: "registered" },
  { label: "Active", value: "active" },
  { label: "Success", value: "success" },
] as const;

export interface AdminReferralsViewProps {
  initialData?: AdminReferralsListResult | null;
}

export function AdminReferralsView({
  initialData = null,
}: AdminReferralsViewProps) {
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [status, setStatus] =
    React.useState<AdminListReferralsInput["status"]>("all");
  const [sortBy, setSortBy] =
    React.useState<AdminListReferralsInput["sortBy"]>("created_at");
  const [sortDirection, setSortDirection] =
    React.useState<AdminListReferralsInput["sortDirection"]>("desc");
  const [dateRange, setDateRange] = React.useState<DateRange>({});
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(25);

  const [listData, setListData] =
    React.useState<AdminReferralsListResult | null>(initialData);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const skippedInitialFetchRef = React.useRef(initialData !== null);

  const { executeAsync, isExecuting } = useAction(listReferralsAction);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) {
        setSearch(searchInput);
        setPage(1);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, search]);

  const loadReferrals = React.useCallback(async () => {
    setErrorMsg(null);
    const res = await executeAsync({
      search: search.trim() || undefined,
      status,
      startDate: dateRange.from,
      endDate: dateRange.to,
      sortBy,
      sortDirection,
      page,
      limit,
    });

    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }

    if (res?.data) {
      setListData(res.data);
    }
  }, [
    executeAsync,
    search,
    status,
    dateRange.from,
    dateRange.to,
    sortBy,
    sortDirection,
    page,
    limit,
  ]);

  React.useEffect(() => {
    if (skippedInitialFetchRef.current) {
      skippedInitialFetchRef.current = false;
      return;
    }
    void loadReferrals();
  }, [loadReferrals]);

  const handleReset = () => {
    setSearchInput("");
    setSearch("");
    setStatus("all");
    setSortBy("created_at");
    setSortDirection("desc");
    setDateRange({});
    setPage(1);
  };

  const items = listData?.items ?? [];
  const total = listData?.total ?? 0;
  const stats = listData?.stats ?? null;
  const hasActiveFilters = Boolean(
    search || status !== "all" || dateRange.from || dateRange.to,
  );
  const isInitialLoading = isExecuting && listData === null;

  return (
    <div className="space-y-4">
      {/* Top Controls Bar: Date Range Picker + Refresh */}
      <div className="flex flex-col gap-3 pb-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0" />
        <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
          <DateRangePicker
            dateRange={dateRange}
            onDateRangeChange={(r) => {
              setDateRange(r);
              setPage(1);
            }}
            align="right"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadReferrals()}
            disabled={isExecuting}
            className="h-8 shrink-0 cursor-pointer gap-1.5 border-border/70 px-2.5 text-xs font-semibold shadow-2xs"
            title="Refresh data"
          >
            <IconRefresh
              className={cn(
                "size-3.5",
                isExecuting && "animate-spin text-primary",
              )}
            />
            <span className="hidden sm:inline">
              {isExecuting ? "Refreshing..." : "Refresh"}
            </span>
          </Button>
        </div>
      </div>

      <AdminReferralsKPI
        stats={stats}
        isLoading={isInitialLoading}
      />

      {/* Search & Status Toolbar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full shrink-0 sm:w-72 md:w-80">
          <IconSearch className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="h-8 w-full border-border/70 bg-card pr-7 pl-8 text-xs placeholder:text-muted-foreground"
          />
          {searchInput ? (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setSearch("");
                setPage(1);
              }}
              className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <IconX className="size-3.5" />
            </button>
          ) : null}
        </div>

        <div className="flex w-full flex-wrap items-center justify-start gap-2 sm:w-auto sm:justify-end">
          <Select
            value={status}
            onValueChange={(val) => {
              if (!val) return;
              setStatus(val as AdminListReferralsInput["status"]);
              setPage(1);
            }}
          >
            <SelectTrigger
              size="sm"
              className="h-8 w-[130px] text-xs"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {STATUS_OPTIONS.map((opt) => (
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

          {hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="h-8 cursor-pointer gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
              title="Reset active filters"
            >
              <IconRotate2 className="size-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </Button>
          ) : null}
        </div>
      </div>

      {errorMsg ? (
        <div className="flex items-center justify-between rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">
          <span>{errorMsg}</span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => void loadReferrals()}
          >
            Retry
          </Button>
        </div>
      ) : null}

      <AdminReferralsTable
        items={items}
        isLoading={isInitialLoading}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortChange={(sb, sd) => {
          setSortBy(sb as AdminListReferralsInput["sortBy"]);
          setSortDirection(sd);
          setPage(1);
        }}
        page={page}
        limit={limit}
        topPagination={
          <DataTablePagination
            position="top"
            currentPage={page}
            totalItems={total}
            itemsPerPage={limit}
            onPageChange={setPage}
            onItemsPerPageChange={(l) => {
              setLimit(l);
              setPage(1);
            }}
            showPageSizeSelector
            itemLabel="referrals"
          />
        }
      />
    </div>
  );
}
