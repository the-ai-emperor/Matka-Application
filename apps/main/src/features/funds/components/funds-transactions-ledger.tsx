"use client";

import * as React from "react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconReceipt2,
} from "@tabler/icons-react";
import { useAction } from "next-safe-action/hooks";
import type {
  ListTransactionsResult,
  Transaction,
  TransactionStatus,
} from "@repo/transactions/types";
import { Button } from "@repo/ui/components/ui/button";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import type { DateRange } from "@/features/transactions/components/date-range-picker";
import { listUserTransactionsAction } from "../actions/funds.actions";
import { FundsTransactionItem } from "./funds-transaction-item";
import {
  TransactionsUserFilterBar,
  type FilterKindBadge,
} from "./transactions-user-filter-bar";

export interface FundsTransactionsLedgerProps {
  initialData: ListTransactionsResult;
  refreshSignal?: number;
}

export function FundsTransactionsLedger({
  initialData,
  refreshSignal = 0,
}: FundsTransactionsLedgerProps) {
  const [transactions, setTransactions] = React.useState<Transaction[]>(
    initialData.transactions,
  );
  const [total, setTotal] = React.useState<number>(initialData.total);

  const [search, setSearch] = React.useState("");
  const [kind, setKind] = React.useState<FilterKindBadge>("all");
  const [status, setStatus] = React.useState<TransactionStatus | "all">("all");
  const [dateRange, setDateRange] = React.useState<DateRange>({});
  const [page, setPage] = React.useState(1);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const limit = 30;

  const { executeAsync: executeList, isExecuting: isLoading } = useAction(
    listUserTransactionsAction,
  );

  const loadTransactions = React.useCallback(async () => {
    const res = await executeList({
      search: search.trim() || undefined,
      kind,
      status,
      dateFrom: dateRange.from,
      dateTo: dateRange.to,
      page,
      limit,
    });
    if (res?.data) {
      setTransactions(res.data.transactions);
      setTotal(res.data.total);
    }
  }, [executeList, search, kind, status, dateRange.from, dateRange.to, page]);

  const queryKey = JSON.stringify({
    search: search.trim(),
    kind,
    status,
    dateFrom: dateRange.from ?? null,
    dateTo: dateRange.to ?? null,
    page,
    refreshSignal,
  });
  const lastQueryKeyRef = React.useRef<string>(queryKey);

  React.useEffect(() => {
    if (queryKey === lastQueryKeyRef.current) {
      return;
    }
    lastQueryKeyRef.current = queryKey;
    void loadTransactions();
  }, [queryKey, loadTransactions]);

  const handleCopyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard error
    }
  };

  const hasActiveFilters = Boolean(
    search ||
    kind !== "all" ||
    status !== "all" ||
    dateRange.from ||
    dateRange.to,
  );
  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-2.5 pt-1">
      <TransactionsUserFilterBar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        kind={kind}
        onKindChange={(v) => {
          setKind(v);
          setPage(1);
        }}
        dateRange={dateRange}
        onDateRangeChange={(range) => {
          setDateRange(range);
          setPage(1);
        }}
        status={status}
        onStatusChange={(v) => {
          setStatus(v);
          setPage(1);
        }}
      />

      {isLoading && transactions.length === 0 ? (
        <div className="space-y-1.5 py-1">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-14 animate-pulse rounded-xl border border-border/50 bg-card"
            />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <Card className="border-border/70 shadow-xs">
          <CardContent className="flex min-h-28 flex-col items-center justify-center space-y-1 p-4 text-center">
            <IconReceipt2 className="size-4 text-muted-foreground" />
            <p className="text-xs font-semibold text-foreground">
              No transactions found
            </p>
            <p className="max-w-xs text-[11px] text-muted-foreground">
              {hasActiveFilters
                ? "Try clearing filters to view your records."
                : "Your deposits and withdrawals will appear here."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-1.5">
          {transactions.map((tx) => (
            <FundsTransactionItem
              key={tx.id}
              tx={tx}
              isCopied={copiedId === tx.id}
              onCopy={(id) => void handleCopyId(id)}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border/50 pt-1.5 text-xs">
          <span className="text-[11px] font-medium text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="h-7 cursor-pointer gap-1 border border-border px-2 text-xs"
            >
              <IconChevronLeft className="size-3.5" />
              <span>Prev</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="h-7 cursor-pointer gap-1 border border-border px-2 text-xs"
            >
              <span>Next</span>
              <IconChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
