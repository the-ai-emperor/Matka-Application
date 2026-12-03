"use client";

import * as React from "react";
import {
  IconAlertCircle,
  IconRotate2,
  IconSearch,
  IconX,
} from "@tabler/icons-react";
import { useAction } from "next-safe-action/hooks";
import type {
  ListTransactionsResult,
  Transaction,
  TransactionKind,
  TransactionStatus,
} from "@repo/transactions/types";
import {
  TRANSACTION_KIND_OPTIONS,
  TRANSACTION_STATUS_OPTIONS,
} from "@repo/transactions/utils";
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
import {
  DateRangePicker,
  getTodayDateRange,
  type DateRange,
} from "@/features/transactions/components/date-range-picker";
import {
  deleteTransactionAction,
  listTransactionsAction,
  updateTransactionDetailsAction,
  updateTransactionStatusAction,
} from "../actions/admin-transactions.actions";
import {
  DeleteTransactionModal,
  EditTransactionModal,
  TransactionStatusModal,
} from "./transaction-modals";
import { TransactionsTable } from "./transactions-table";

export interface TransactionsViewProps {
  mode?: "all" | "deposits" | "withdrawals";
  authId?: string;
  dateRange?: DateRange;
  onDateRangeChange?: (range: DateRange) => void;
  initialData?: ListTransactionsResult | null;
  onChanged?: () => void;
  refreshSignal?: number;
}

export function TransactionsView({
  mode = "all",
  authId,
  dateRange: propRange,
  onDateRangeChange,
  initialData = null,
  onChanged,
  refreshSignal = 0,
}: TransactionsViewProps) {
  const defaultKind: TransactionKind | "all" | "other" =
    mode === "deposits"
      ? "deposit"
      : mode === "withdrawals"
        ? "withdrawal"
        : "all";

  const [transactions, setTransactions] = React.useState<Transaction[]>(
    initialData?.transactions ?? [],
  );
  const [total, setTotal] = React.useState<number>(initialData?.total ?? 0);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState<TransactionStatus | "all">("all");
  const [kind, setKind] = React.useState<TransactionKind | "all" | "other">(
    defaultKind,
  );
  const [internalRange, setInternalRange] = React.useState<DateRange>(() =>
    authId ? {} : getTodayDateRange(),
  );
  const activeRange = propRange !== undefined ? propRange : internalRange;

  const [sortBy, setSortBy] = React.useState<
    "created_at" | "amount" | "status" | "kind"
  >("created_at");
  const [sortDirection, setSortDirection] = React.useState<"asc" | "desc">(
    "desc",
  );
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(25);

  const [statusTarget, setStatusTarget] = React.useState<{
    tx: Transaction;
    status: "success" | "failed";
  } | null>(null);
  const [editingTx, setEditingTx] = React.useState<Transaction | null>(null);
  const [deletingTx, setDeletingTx] = React.useState<Transaction | null>(null);

  const { executeAsync: executeList, isExecuting: isListExecuting } = useAction(
    listTransactionsAction,
  );
  const { executeAsync: executeStatus, isExecuting: isStatusExecuting } =
    useAction(updateTransactionStatusAction);
  const { executeAsync: executeUpdate, isExecuting: isUpdateExecuting } =
    useAction(updateTransactionDetailsAction);
  const { executeAsync: executeDelete, isExecuting: isDeleteExecuting } =
    useAction(deleteTransactionAction);

  const fetchTransactions = React.useCallback(async () => {
    setErrorMsg(null);
    const res = await executeList({
      authId,
      kind:
        mode === "deposits"
          ? "deposit"
          : mode === "withdrawals"
            ? "withdrawal"
            : kind,
      status,
      search: search.trim() || undefined,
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
      setTransactions(res.data.transactions);
      setTotal(res.data.total);
    }
  }, [
    executeList,
    authId,
    mode,
    kind,
    status,
    search,
    activeRange.from,
    activeRange.to,
    sortBy,
    sortDirection,
    page,
    limit,
  ]);

  const queryKey = JSON.stringify({
    authId: authId ?? null,
    mode,
    kind,
    status,
    search: search.trim(),
    from: activeRange.from ?? null,
    to: activeRange.to ?? null,
    sortBy,
    sortDirection,
    page,
    limit,
    refreshSignal,
  });
  const lastQueryKeyRef = React.useRef<string | null>(
    initialData ? queryKey : null,
  );
  React.useEffect(() => {
    if (lastQueryKeyRef.current === queryKey) {
      return;
    }
    lastQueryKeyRef.current = queryKey;
    void fetchTransactions();
  }, [queryKey, fetchTransactions]);

  const handleDateChange = (next: DateRange) => {
    if (onDateRangeChange) onDateRangeChange(next);
    else setInternalRange(next);
    setPage(1);
  };

  const handleReset = () => {
    setSearch("");
    setStatus("all");
    setKind(defaultKind);
    setSortBy("created_at");
    setSortDirection("desc");
    handleDateChange(authId ? {} : getTodayDateRange());
    setPage(1);
  };

  const handleConfirmStatus = async (
    id: string,
    target: "success" | "failed",
    note?: string,
  ) => {
    const res = await executeStatus({ id, status: target, note });
    if (res?.serverError?.message) throw new Error(res.serverError.message);
    await fetchTransactions();
    onChanged?.();
  };

  const handleConfirmEdit = async (input: {
    id: string;
    amount?: number;
    kind?: TransactionKind;
    status?: TransactionStatus;
    note?: string;
  }) => {
    const res = await executeUpdate(input);
    if (res?.serverError?.message) throw new Error(res.serverError.message);
    await fetchTransactions();
    onChanged?.();
  };

  const handleConfirmDelete = async (id: string) => {
    const res = await executeDelete({ id });
    if (res?.serverError?.message) throw new Error(res.serverError.message);
    await fetchTransactions();
    onChanged?.();
  };

  const selectedStatusLabel =
    TRANSACTION_STATUS_OPTIONS.find((o) => o.value === status)?.label ??
    "All Statuses";
  const selectedKindLabel =
    TRANSACTION_KIND_OPTIONS.find((o) => o.value === kind)?.label ??
    "All Types";

  const hasFilters = Boolean(
    search ||
    status !== "all" ||
    (mode === "all" && kind !== "all") ||
    (propRange === undefined && (activeRange.from || activeRange.to)),
  );

  const toolbar = (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-[200px] flex-1">
        <IconSearch className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          aria-label="Search transactions"
          className="h-8 w-full pr-7 pl-8 text-xs"
        />
        {search && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setPage(1);
            }}
            className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <IconX className="size-3.5" />
          </button>
        )}
      </div>

      <Select
        value={status}
        onValueChange={(val) => {
          setStatus(val as TransactionStatus | "all");
          setPage(1);
        }}
      >
        <SelectTrigger className="h-8 w-[125px] text-xs">
          <SelectValue>{selectedStatusLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {TRANSACTION_STATUS_OPTIONS.map((opt) => (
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

      {mode === "all" && (
        <Select
          value={kind}
          onValueChange={(val) => {
            setKind(val as TransactionKind | "all" | "other");
            setPage(1);
          }}
        >
          <SelectTrigger className="h-8 w-[145px] text-xs">
            <SelectValue>{selectedKindLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {TRANSACTION_KIND_OPTIONS.map((opt) => (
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
      )}

      {propRange === undefined && (
        <DateRangePicker
          value={activeRange}
          onChange={handleDateChange}
        />
      )}

      {hasFilters && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleReset}
          className="h-8 gap-1 border border-border px-2.5 text-xs"
        >
          <IconRotate2 className="size-3.5" />
          <span>Reset</span>
        </Button>
      )}
    </div>
  );

  return (
    <div className="space-y-3">
      {errorMsg && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          <span className="inline-flex items-center gap-1.5">
            <IconAlertCircle className="size-4 shrink-0" />
            <span>{errorMsg}</span>
          </span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => void fetchTransactions()}
            className="border border-destructive/40"
          >
            Retry
          </Button>
        </div>
      )}

      <TransactionsTable
        transactions={transactions}
        showUser={!authId}
        isLoading={isListExecuting && transactions.length === 0}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortChange={(sb, sd) => {
          const allowed = ["created_at", "amount", "status", "kind"];
          setSortBy(
            allowed.includes(sb)
              ? (sb as "created_at" | "amount" | "status" | "kind")
              : "created_at",
          );
          setSortDirection(sd);
          setPage(1);
        }}
        onApprove={(tx) => setStatusTarget({ tx, status: "success" })}
        onDecline={(tx) => setStatusTarget({ tx, status: "failed" })}
        onEdit={(tx) => setEditingTx(tx)}
        onDelete={(tx) => setDeletingTx(tx)}
        page={page}
        pageSize={limit}
        toolbar={toolbar}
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
            itemLabel="transactions"
          />
        }
      />

      <TransactionStatusModal
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        transaction={statusTarget?.tx ?? null}
        targetStatus={statusTarget?.status ?? "success"}
        onConfirm={handleConfirmStatus}
        isPending={isStatusExecuting}
      />

      <EditTransactionModal
        isOpen={Boolean(editingTx)}
        onClose={() => setEditingTx(null)}
        transaction={editingTx}
        onConfirm={handleConfirmEdit}
        isPending={isUpdateExecuting}
      />

      <DeleteTransactionModal
        isOpen={Boolean(deletingTx)}
        onClose={() => setDeletingTx(null)}
        transaction={deletingTx}
        onConfirm={handleConfirmDelete}
        isPending={isDeleteExecuting}
      />
    </div>
  );
}
