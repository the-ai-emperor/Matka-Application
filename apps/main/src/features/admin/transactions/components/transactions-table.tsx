"use client";

import * as React from "react";
import Link from "next/link";
import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type OnChangeFn,
  type RowPinningState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import {
  IconBrandWhatsapp,
  IconEdit,
  IconExternalLink,
  IconTrash,
} from "@tabler/icons-react";
import { formatDisplayPhone } from "@repo/auth/schemas";
import type { Transaction } from "@repo/transactions/types";
import { formatRupees, isCreditTransaction } from "@repo/transactions/utils";
import {
  AdvanceDataTable,
  RowPinButton,
  TableColumnHeader,
  TableViewOptions,
} from "@repo/ui/components/data-table";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";
import {
  TransactionKindBadge,
  TransactionStatusBadge,
} from "@/features/transactions/components/transaction-badges";

const coreRowModel = getCoreRowModel<Transaction>();
const getRowId = (row: Transaction) => row.id;

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export interface TransactionsTableProps {
  transactions: Transaction[];
  showUser?: boolean;
  isLoading?: boolean;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
  onSortChange?: (sortBy: string, sortDirection: "asc" | "desc") => void;
  onApprove: (tx: Transaction) => void;
  onDecline: (tx: Transaction) => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
  page?: number;
  pageSize?: number;
  topPagination?: React.ReactNode;
  toolbar?: React.ReactNode;
}

export function TransactionsTable({
  transactions,
  showUser = true,
  isLoading = false,
  sortBy = "created_at",
  sortDirection = "desc",
  onSortChange,
  onApprove,
  onDecline,
  onEdit,
  onDelete,
  page = 1,
  pageSize = 25,
  topPagination,
  toolbar,
}: TransactionsTableProps) {
  "use no memo";

  const [rowPinning, setRowPinning] = React.useState<RowPinningState>({
    top: [],
    bottom: [],
  });
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});

  const sorting = React.useMemo<SortingState>(
    () => [{ id: sortBy, desc: sortDirection === "desc" }],
    [sortBy, sortDirection],
  );

  const handleSortingChange: OnChangeFn<SortingState> = React.useCallback(
    (updater) => {
      if (!onSortChange) return;
      const next = typeof updater === "function" ? updater(sorting) : updater;
      const first = next[0];
      if (!first) {
        onSortChange("created_at", "desc");
        return;
      }
      onSortChange(first.id, first.desc ? "desc" : "asc");
    },
    [onSortChange, sorting],
  );

  const columns = React.useMemo<ColumnDef<Transaction>[]>(() => {
    const cols: ColumnDef<Transaction>[] = [
      {
        id: "pin",
        header: () => <span className="sr-only">Pin</span>,
        cell: ({ row }) => <RowPinButton row={row} />,
        enableSorting: false,
        enableHiding: false,
        size: 36,
      },
      {
        id: "record_no",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="#"
          />
        ),
        cell: ({ row }) => (
          <span className="block w-6 text-center font-mono text-xs text-muted-foreground">
            {(page - 1) * pageSize + row.index + 1}
          </span>
        ),
        enableSorting: false,
        size: 44,
      },
      {
        id: "id",
        accessorKey: "id",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Tx ID"
          />
        ),
        cell: ({ row }) => (
          <Link
            href={`/admin/transactions/${row.original.id}`}
            className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-primary hover:underline"
          >
            <span>#{row.original.id.slice(0, 8)}</span>
            <IconExternalLink className="size-3 opacity-60" />
          </Link>
        ),
        enableSorting: false,
      },
    ];

    if (showUser) {
      cols.push(
        {
          id: "userName",
          accessorFn: (row) => row.user?.name || "",
          header: ({ column }) => (
            <TableColumnHeader
              column={column}
              title="Player Name"
            />
          ),
          cell: ({ row }) => {
            const u = row.original.user;
            return (
              <Link
                href={`/admin/user/${row.original.authId}`}
                className="inline-flex items-center gap-1 truncate text-xs font-medium text-primary hover:underline"
              >
                <span className="truncate">{u?.name || "Player"}</span>
                <IconExternalLink className="size-3 shrink-0 opacity-60" />
              </Link>
            );
          },
          enableSorting: false,
        },
        {
          id: "mobile",
          header: ({ column }) => (
            <TableColumnHeader
              column={column}
              title="Mobile Number"
            />
          ),
          cell: ({ row }) => {
            const raw = row.original.user?.phone || "";
            const formatted = formatDisplayPhone(raw);
            const clean10 = raw.replace(/\D/g, "").slice(-10);
            const valid = /^[0-9]{10}$/.test(clean10);

            if (!valid) {
              return (
                <span className="font-mono text-xs text-muted-foreground">
                  {formatted || raw || "—"}
                </span>
              );
            }

            return (
              <a
                href={`https://wa.me/91${clean10}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs whitespace-nowrap text-foreground transition-colors hover:text-emerald-500 hover:underline"
                title="Open WhatsApp Chat"
                onClick={(e) => e.stopPropagation()}
              >
                <span>{formatted || raw}</span>
                <IconBrandWhatsapp className="size-3.5 shrink-0 text-emerald-500" />
              </a>
            );
          },
          enableSorting: false,
        },
      );
    }

    cols.push(
      {
        id: "kind",
        accessorKey: "kind",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Type"
          />
        ),
        cell: ({ row }) => <TransactionKindBadge kind={row.original.kind} />,
      },
      {
        id: "amount",
        accessorKey: "amount",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Amount"
          />
        ),
        cell: ({ row }) => {
          const credit = isCreditTransaction(row.original.kind);
          return (
            <span
              className={cn(
                "font-mono text-xs font-bold whitespace-nowrap",
                credit ? "text-emerald-500" : "text-rose-500",
              )}
            >
              {credit ? "+" : "-"}
              {formatRupees(row.original.amount)}
            </span>
          );
        },
      },
      {
        id: "status",
        accessorKey: "status",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Status"
          />
        ),
        cell: ({ row }) => (
          <TransactionStatusBadge status={row.original.status} />
        ),
      },
      {
        id: "is_automatic",
        accessorKey: "isAutomatic",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Method"
          />
        ),
        cell: ({ row }) =>
          row.original.isAutomatic ? (
            <span className="inline-flex items-center rounded border border-sky-500/30 bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-sky-500">
              Auto
            </span>
          ) : (
            <span className="inline-flex items-center rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
              Manual
            </span>
          ),
        enableSorting: false,
      },
      {
        id: "note",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Note / Ref"
          />
        ),
        cell: ({ row }) => {
          const { note, systemNote, refId } = row.original;
          return (
            <div className="max-w-[240px] space-y-0.5 text-xs">
              <p className="truncate font-medium text-foreground">
                {note || "—"}
              </p>
              {(systemNote || refId) && (
                <p className="truncate font-mono text-[10px] text-muted-foreground">
                  {systemNote || `Ref #${refId?.slice(0, 8)}`}
                </p>
              )}
            </div>
          );
        },
        enableSorting: false,
      },
      {
        id: "created_at",
        accessorKey: "createdAt",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Date"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-[11px] whitespace-nowrap text-muted-foreground">
            {dateTimeFormatter.format(new Date(row.original.createdAt))}
          </span>
        ),
      },
      {
        id: "actions",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Actions"
          />
        ),
        cell: ({ row }) => {
          const tx = row.original;
          const isPending = tx.status === "pending";

          return (
            <div className="flex items-center justify-end gap-1.5">
              {isPending && (
                <>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => onApprove(tx)}
                    className="h-6 cursor-pointer border border-emerald-500/30 px-2 text-xs font-semibold text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400"
                  >
                    Accept
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => onDecline(tx)}
                    className="h-6 cursor-pointer border border-rose-500/30 px-2 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
                  >
                    Reject
                  </Button>
                </>
              )}
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={() => onEdit(tx)}
                className="h-6 cursor-pointer border border-border px-1.5 text-muted-foreground hover:text-primary"
                title="Edit Transaction"
              >
                <IconEdit className="size-3" />
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="icon-xs"
                onClick={() => onDelete(tx)}
                className="h-6 cursor-pointer border border-destructive/40 px-1.5"
                title="Delete Transaction"
              >
                <IconTrash className="size-3" />
              </Button>
            </div>
          );
        },
        enableSorting: false,
        enableHiding: false,
      },
    );

    return cols;
  }, [page, pageSize, showUser, onApprove, onDecline, onEdit, onDelete]);

  // TanStack Table's useReactTable exposes un-memoizable helper methods intentionally skipped by React Compiler.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: transactions,
    columns,
    getRowId,
    enableRowPinning: true,
    manualSorting: true,
    state: {
      sorting,
      rowPinning,
      columnVisibility,
    },
    onSortingChange: handleSortingChange,
    onRowPinningChange: setRowPinning,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: coreRowModel,
  });

  return (
    <div className="space-y-3">
      {toolbar && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">{toolbar}</div>
          <TableViewOptions table={table} />
        </div>
      )}

      {!toolbar && (
        <div className="flex justify-end">
          <TableViewOptions table={table} />
        </div>
      )}

      {topPagination}

      <AdvanceDataTable
        table={table}
        isLoading={isLoading}
        emptyTitle="No transactions found"
        emptyDescription="Try clearing active filters or date range."
      />
    </div>
  );
}
