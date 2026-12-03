"use client";

import * as React from "react";
import Link from "next/link";
import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnPinningState,
  type OnChangeFn,
  type RowPinningState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { IconBrandWhatsapp, IconExternalLink } from "@tabler/icons-react";
import { formatDisplayPhone } from "@repo/auth/schemas";
import type { AuthUser } from "@repo/auth/types";
import { formatRupees } from "@repo/transactions/utils";
import {
  AdvanceDataTable,
  RowPinButton,
  TableColumnHeader,
  TableViewOptions,
} from "@repo/ui/components/data-table";
import { Badge } from "@repo/ui/components/ui/badge";

const coreRowModel = getCoreRowModel<AuthUser>();
const getRowId = (row: AuthUser) => row.id;

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export interface UsersTableProps {
  users: AuthUser[];
  isLoading?: boolean;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
  onSortChange?: (sortBy: string, sortDirection: "asc" | "desc") => void;
  page?: number;
  limit?: number;
  topPagination?: React.ReactNode;
}

export function UsersTable({
  users,
  isLoading = false,
  sortBy = "created_at",
  sortDirection = "desc",
  onSortChange,
  page = 1,
  limit = 25,
  topPagination,
}: UsersTableProps) {
  "use no memo";

  const [rowPinning, setRowPinning] = React.useState<RowPinningState>({
    top: [],
    bottom: [],
  });
  const [columnPinning, setColumnPinning] = React.useState<ColumnPinningState>({
    left: [],
    right: [],
  });
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});

  const sorting = React.useMemo<SortingState>(
    () => [{ id: sortBy, desc: sortDirection === "desc" }],
    [sortBy, sortDirection],
  );

  const handleSortingChange: OnChangeFn<SortingState> = React.useCallback(
    (updater) => {
      const next = typeof updater === "function" ? updater(sorting) : updater;
      if (onSortChange) {
        const first = next[0];
        if (first) {
          onSortChange(first.id, first.desc ? "desc" : "asc");
        } else {
          onSortChange("created_at", "desc");
        }
      }
    },
    [sorting, onSortChange],
  );

  const columns = React.useMemo<ColumnDef<AuthUser>[]>(
    () => [
      {
        id: "pin",
        header: () => <span className="sr-only">Pin</span>,
        cell: ({ row }) => <RowPinButton row={row} />,
        enableSorting: false,
        enableHiding: false,
        enablePinning: false,
        size: 40,
      },
      {
        id: "record_no",
        header: "#",
        meta: { title: "#" },
        cell: ({ row }) => (
          <span className="block w-6 text-center font-mono text-xs text-muted-foreground">
            {(page - 1) * limit + row.index + 1}
          </span>
        ),
        enableSorting: false,
        enablePinning: false,
        size: 48,
      },
      {
        id: "name",
        accessorKey: "name",
        meta: { title: "Player Name" },
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Player Name"
          />
        ),
        cell: ({ row }) => (
          <Link
            href={`/admin/user/${encodeURIComponent(row.original.id)}`}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            <span>{row.original.name || "Unnamed"}</span>
            <IconExternalLink className="size-3 opacity-60" />
          </Link>
        ),
        size: 180,
      },
      {
        id: "phone",
        meta: { title: "Mobile Number" },
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Mobile Number"
          />
        ),
        cell: ({ row }) => {
          const clean10 = row.original.phone.replace(/\D/g, "").slice(-10);
          return (
            <div className="flex items-center gap-1.5">
              {clean10.length === 10 ? (
                <a
                  href={`https://wa.me/91${clean10}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded p-1 text-emerald-500 transition-colors hover:bg-emerald-500/10 hover:text-emerald-400"
                  title="Open WhatsApp"
                  onClick={(e) => e.stopPropagation()}
                >
                  <IconBrandWhatsapp className="size-3.5" />
                </a>
              ) : null}
              <span className="font-mono text-xs text-foreground">
                {formatDisplayPhone(row.original.phone)}
              </span>
            </div>
          );
        },
        enableSorting: false,
        size: 180,
      },
      {
        id: "user_type",
        accessorKey: "userType",
        meta: { title: "Role" },
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Role"
          />
        ),
        cell: ({ row }) => {
          const userType = row.original.userType;
          const badgeClass =
            userType === "admin"
              ? "border-purple-500/20 bg-purple-500/10 text-purple-400"
              : userType === "demo"
                ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
                : "border-blue-500/20 bg-blue-500/10 text-blue-400";
          const label =
            userType === "admin"
              ? "Admin"
              : userType === "demo"
                ? "Demo"
                : "Player";

          return (
            <Badge
              variant="outline"
              className={`text-[10px] ${badgeClass}`}
            >
              {label}
            </Badge>
          );
        },
        size: 110,
      },
      {
        id: "is_active",
        accessorKey: "isActive",
        meta: { title: "Status" },
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Status"
          />
        ),
        cell: ({ row }) => {
          if (!row.original.isActive) {
            return (
              <Badge
                variant="outline"
                className="border-rose-500/20 bg-rose-500/10 text-[10px] text-rose-400"
              >
                Inactive
              </Badge>
            );
          }
          if (row.original.walletStatus !== "active") {
            return (
              <Badge
                variant="outline"
                className="border-rose-500/20 bg-rose-500/10 text-[10px] text-rose-400"
              >
                Wallet Frozen
              </Badge>
            );
          }
          if (!row.original.isVerified) {
            return (
              <Badge
                variant="outline"
                className="border-amber-500/20 bg-amber-500/10 text-[10px] text-amber-400"
              >
                Unverified
              </Badge>
            );
          }
          return (
            <Badge
              variant="outline"
              className="border-emerald-500/20 bg-emerald-500/10 text-[10px] text-emerald-400"
            >
              Active
            </Badge>
          );
        },
        size: 110,
      },
      {
        id: "balance",
        accessorKey: "balance",
        meta: { title: "Balance" },
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Balance"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs font-bold text-foreground">
            {formatRupees(row.original.balance ?? 0)}
          </span>
        ),
        size: 120,
      },
      {
        id: "created_at",
        accessorKey: "createdAt",
        meta: { title: "Registered" },
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Registered"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {dateFormatter.format(new Date(row.original.createdAt))}
          </span>
        ),
        size: 130,
      },
    ],
    [page, limit],
  );

  const table = useReactTable({
    data: users,
    columns,
    state: { sorting, rowPinning, columnPinning, columnVisibility },
    enableRowPinning: true,
    enableColumnPinning: true,
    manualSorting: true,
    onRowPinningChange: setRowPinning,
    onColumnPinningChange: setColumnPinning,
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: handleSortingChange,
    getCoreRowModel: coreRowModel,
    getRowId,
  });

  return (
    <AdvanceDataTable
      table={table}
      isLoading={isLoading}
      emptyTitle="No users found"
      emptyDescription="No user records match your search or filter parameters."
      topPagination={topPagination}
      tableControls={<TableViewOptions table={table} />}
    />
  );
}
