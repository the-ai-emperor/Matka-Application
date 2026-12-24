"use client";

import * as React from "react";
import { IconAlertCircle, IconSearch, IconX } from "@tabler/icons-react";
import { useApiAction as useAction } from "@/lib/api-client";
import {
  DateRangePicker,
  getTodayDateRange,
  type DateRange,
} from "@repo/common/components/date-range-picker";
import type {
  AdminPaymentItem,
  ListAdminPaymentsResult,
  PaymentStatus,
} from "@repo/transactions/types";
import { PAYMENT_STATUS_OPTIONS } from "@repo/transactions/utils";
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
import { listPaymentsAction } from "../actions/admin-payments.actions";
import { PaymentsTable } from "./payments-table";

export interface PaymentsViewProps {
  dateRange?: DateRange;
  onDateRangeChange?: (range: DateRange) => void;
  initialData?: ListAdminPaymentsResult | null;
  refreshSignal?: number;
}

export function PaymentsView({
  dateRange: propRange,
  onDateRangeChange,
  initialData = null,
  refreshSignal = 0,
}: PaymentsViewProps) {
  const [payments, setPayments] = React.useState<AdminPaymentItem[]>(
    initialData?.payments ?? [],
  );
  const [total, setTotal] = React.useState<number>(initialData?.total ?? 0);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState<PaymentStatus | "all">("all");
  const [internalRange, setInternalRange] = React.useState<DateRange>(() =>
    getTodayDateRange(),
  );
  const activeRange = propRange !== undefined ? propRange : internalRange;

  const [sortBy, setSortBy] = React.useState<
    "created_at" | "amount" | "status"
  >("created_at");
  const [sortDirection, setSortDirection] = React.useState<"asc" | "desc">(
    "desc",
  );
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(25);

  const { executeAsync: executeList, isExecuting: isLoading } =
    useAction(listPaymentsAction);

  const loadPayments = React.useCallback(async () => {
    setErrorMsg(null);
    const res = await executeList({
      search: search.trim() || undefined,
      status,
      dateFrom: activeRange.from,
      dateTo: activeRange.to,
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
      setPayments(res.data.payments);
      setTotal(res.data.total);
    }
  }, [
    activeRange.from,
    activeRange.to,
    executeList,
    limit,
    page,
    search,
    sortBy,
    sortDirection,
    status,
  ]);

  const queryKey = JSON.stringify({
    search: search.trim(),
    status,
    dateFrom: activeRange.from ?? null,
    dateTo: activeRange.to ?? null,
    sortBy,
    sortDirection,
    page,
    limit,
    refreshSignal,
  });

  const initialKeyRef = React.useRef<string | null>(
    initialData ? queryKey : null,
  );

  React.useEffect(() => {
    if (initialKeyRef.current === queryKey) {
      initialKeyRef.current = null;
      return;
    }
    void loadPayments();
  }, [loadPayments, queryKey]);

  const handleSortChange = (col: string, dir: "asc" | "desc") => {
    const mapped = col === "amount" || col === "status" ? col : "created_at";
    setSortBy(mapped);
    setSortDirection(dir);
    setPage(1);
  };

  const handleRangeChange = (nextRange: DateRange) => {
    if (onDateRangeChange) {
      onDateRangeChange(nextRange);
    } else {
      setInternalRange(nextRange);
    }
    setPage(1);
  };

  const handleReset = () => {
    setSearch("");
    setStatus("all");
    handleRangeChange(getTodayDateRange());
    setPage(1);
  };

  const hasFilters = Boolean(search.trim() || status !== "all");

  const filterBar = (
    <div className="flex flex-col items-stretch justify-between gap-2.5 sm:flex-row sm:items-center">
      <div className="flex flex-1 items-center gap-2">
        <div className="relative max-w-sm flex-1">
          <IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            aria-label="Search payments"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-8 bg-card pl-8 text-xs"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <IconX className="size-3.5" />
            </button>
          )}
        </div>

        <Select
          value={status}
          onValueChange={(val) => {
            setStatus((val as PaymentStatus | "all") ?? "all");
            setPage(1);
          }}
        >
          <SelectTrigger className="h-8 w-36 shrink-0 bg-card text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {PAYMENT_STATUS_OPTIONS.map((opt) => (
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

        {propRange === undefined && (
          <DateRangePicker
            value={activeRange}
            onChange={handleRangeChange}
          />
        )}
      </div>

      {hasFilters && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="h-8 cursor-pointer gap-1 self-end px-2 text-xs text-muted-foreground sm:self-auto"
        >
          <IconX className="size-3.5" />
          <span>Reset Filters</span>
        </Button>
      )}
    </div>
  );

  const pagination = (
    <DataTablePagination
      position="top"
      currentPage={page}
      totalItems={total}
      itemsPerPage={limit}
      onPageChange={setPage}
      onItemsPerPageChange={(nextLimit) => {
        setLimit(nextLimit);
        setPage(1);
      }}
      showPageSizeSelector
      itemLabel="payments"
    />
  );

  return (
    <div className="space-y-4">
      {filterBar}

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          <IconAlertCircle className="size-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <PaymentsTable
        payments={payments}
        isLoading={isLoading}
        page={page}
        pageSize={limit}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortChange={handleSortChange}
        topPagination={pagination}
      />
    </div>
  );
}
