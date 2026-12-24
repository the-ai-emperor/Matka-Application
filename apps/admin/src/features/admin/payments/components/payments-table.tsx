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
import { IconExternalLink } from "@tabler/icons-react";
import { PhoneLink } from "@repo/common/components/phone-link";
import type { AdminPaymentItem } from "@repo/transactions/types";
import { formatRupees } from "@repo/transactions/utils";
import {
  AdvanceDataTable,
  RowPinButton,
  TableColumnHeader,
  TableViewOptions,
} from "@repo/ui/components/data-table";
import { PaymentStatusBadge } from "./payment-status-badge";

const coreRowModel = getCoreRowModel<AdminPaymentItem>();
const getRowId = (row: AdminPaymentItem) => row.id;

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export interface PaymentsTableProps {
  payments: AdminPaymentItem[];
  isLoading?: boolean;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
  onSortChange?: (sortBy: string, sortDirection: "asc" | "desc") => void;
  topPagination?: React.ReactNode;
  toolbar?: React.ReactNode;
}

export function PaymentsTable({
  payments,
  isLoading = false,
  page = 1,
  pageSize = 25,
  sortBy = "created_at",
  sortDirection = "desc",
  onSortChange,
  topPagination,
  toolbar,
}: PaymentsTableProps) {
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
    [sorting, onSortChange],
  );

  const columns = React.useMemo<ColumnDef<AdminPaymentItem>[]>(
    () => [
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
            title="Payment ID"
          />
        ),
        cell: ({ row }) => (
          <Link
            href={`/payments/detail?id=${encodeURIComponent(row.original.id)}`}
            className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-primary hover:underline"
          >
            <span>#{row.original.id.slice(0, 8)}</span>
            <IconExternalLink className="size-3 opacity-60" />
          </Link>
        ),
        enableSorting: false,
      },
      {
        id: "userName",
        accessorFn: (row) => row.user?.name || "Player",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Player Name"
          />
        ),
        cell: ({ row }) => (
          <Link
            href={`/user/detail?id=${encodeURIComponent(row.original.authId)}`}
            className="inline-flex items-center gap-1 truncate text-xs font-medium text-primary hover:underline"
          >
            <span className="truncate">
              {row.original.user?.name || "Player"}
            </span>
            <IconExternalLink className="size-3 shrink-0 opacity-60" />
          </Link>
        ),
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
        cell: ({ row }) => (
          <PhoneLink
            phone={
              row.original.user?.phone ||
              row.original.customerMobile ||
              undefined
            }
          />
        ),
        enableSorting: false,
      },
      {
        id: "amount",
        accessorKey: "amountRupees",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Amount"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs font-bold text-foreground">
            {formatRupees(row.original.amountRupees)}
          </span>
        ),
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
        cell: ({ row }) => <PaymentStatusBadge status={row.original.status} />,
      },
      {
        id: "gatewayOrderId",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Gateway Order"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.gatewayOrderId || "—"}
          </span>
        ),
        enableSorting: false,
      },
      {
        id: "utr",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="UTR / Ref"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.utr || row.original.gatewayTxnId || "—"}
          </span>
        ),
        enableSorting: false,
      },
      {
        id: "provider",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Provider"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.provider || row.original.accountLabel || "MXPay"}
          </span>
        ),
        enableSorting: false,
      },
      {
        id: "transactionId",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Transaction"
          />
        ),
        cell: ({ row }) => {
          const txId = row.original.transactionId;
          if (!txId) {
            return <span className="text-xs text-muted-foreground">—</span>;
          }
          return (
            <Link
              href={`/transactions/detail?id=${encodeURIComponent(txId)}`}
              className="inline-flex items-center gap-1 font-mono text-xs text-primary hover:underline"
            >
              <span>{txId.slice(0, 8)}...</span>
              <IconExternalLink className="size-3 opacity-60" />
            </Link>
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
            title="Created At"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">
            {dateTimeFormatter.format(new Date(row.original.createdAt))}
          </span>
        ),
      },
    ],
    [page, pageSize],
  );

  // TanStack Table's useReactTable exposes un-memoizable helper methods intentionally skipped by React Compiler.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: payments,
    columns,
    state: {
      sorting,
      rowPinning,
      columnVisibility,
    },
    enableRowPinning: true,
    enableColumnPinning: true,
    manualSorting: true,
    onRowPinningChange: setRowPinning,
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: handleSortingChange,
    getCoreRowModel: coreRowModel,
    getRowId,
  });

  return (
    <div className="space-y-3">
      {toolbar ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1">{toolbar}</div>
            <TableViewOptions table={table} />
          </div>
          {topPagination}
        </>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">{topPagination}</div>
          <TableViewOptions table={table} />
        </div>
      )}

      <AdvanceDataTable
        table={table}
        isLoading={isLoading}
        emptyTitle="No payment records found"
      />
    </div>
  );
}
