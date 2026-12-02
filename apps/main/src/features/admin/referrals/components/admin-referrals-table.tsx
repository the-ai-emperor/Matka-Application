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
} from "@tanstack/react-table";
import { IconBrandWhatsapp, IconExternalLink } from "@tabler/icons-react";
import { cleanPhoneDigits, formatDisplayPhone } from "@repo/auth/schemas";
import type { AdminReferralItem } from "@repo/referrals/types";
import {
  AdvanceDataTable,
  RowPinButton,
  TableColumnHeader,
  TableViewOptions,
} from "@repo/ui/components/data-table";
import { Badge } from "@repo/ui/components/ui/badge";

const coreRowModel = getCoreRowModel<AdminReferralItem>();
const getRowId = (row: AdminReferralItem) => row.id;

export interface AdminReferralsTableProps {
  items: AdminReferralItem[];
  isLoading?: boolean;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
  onSortChange?: (sortBy: string, sortDirection: "asc" | "desc") => void;
  page?: number;
  limit?: number;
  topPagination?: React.ReactNode;
}

export function AdminReferralsTable({
  items,
  isLoading = false,
  sortBy = "created_at",
  sortDirection = "desc",
  onSortChange,
  page = 1,
  limit = 25,
  topPagination,
}: AdminReferralsTableProps) {
  const [rowPinning, setRowPinning] = React.useState<RowPinningState>({
    top: [],
    bottom: [],
  });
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

  const columns = React.useMemo<ColumnDef<AdminReferralItem>[]>(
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
        header: "#",
        cell: ({ row }) => (
          <span className="block w-6 text-center font-mono text-muted-foreground">
            {(page - 1) * limit + row.index + 1}
          </span>
        ),
        enableSorting: false,
        size: 44,
      },
      {
        id: "referral_code",
        accessorKey: "referralCode",
        header: "Referral Code",
        cell: ({ row }) => (
          <Link
            href={`/admin/referrals?id=${encodeURIComponent(row.original.id)}`}
            className="inline-block rounded border border-primary/20 bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary hover:underline"
          >
            {row.original.referralCode}
          </Link>
        ),
        enableSorting: false,
      },
      {
        id: "referrerName",
        accessorFn: (row) => row.referrer.name || "",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Referrer Name"
          />
        ),
        cell: ({ row }) => {
          const r = row.original.referrer;
          return (
            <Link
              href={`/admin/user/${encodeURIComponent(r.id)}`}
              className="inline-flex items-center gap-1 truncate font-bold text-primary hover:underline"
            >
              <span className="truncate">{r.name || "Player"}</span>
              <IconExternalLink className="size-3 shrink-0 opacity-60" />
            </Link>
          );
        },
      },
      {
        id: "referrerMobile",
        header: "Referrer Mobile",
        cell: ({ row }) => {
          const raw = row.original.referrer.phone || "";
          const formatted = formatDisplayPhone(raw);
          const clean10 = cleanPhoneDigits(raw).slice(-10);
          const valid = clean10.length === 10;

          return (
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <span className="text-foreground">{formatted || raw || "—"}</span>
              {valid ? (
                <a
                  href={`https://wa.me/91${clean10}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded p-0.5 text-emerald-500 transition-colors hover:bg-emerald-500/10 hover:text-emerald-400"
                  title="Chat with Referrer on WhatsApp"
                  onClick={(e) => e.stopPropagation()}
                >
                  <IconBrandWhatsapp className="size-3.5" />
                </a>
              ) : null}
            </div>
          );
        },
        enableSorting: false,
      },
      {
        id: "referredUserName",
        accessorFn: (row) => row.referredUser.name || "",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Referred Player"
          />
        ),
        cell: ({ row }) => {
          const u = row.original.referredUser;
          return (
            <Link
              href={`/admin/user/${encodeURIComponent(u.id)}`}
              className="inline-flex items-center gap-1 truncate font-bold text-primary hover:underline"
            >
              <span className="truncate">{u.name || "Player"}</span>
              <IconExternalLink className="size-3 shrink-0 opacity-60" />
            </Link>
          );
        },
      },
      {
        id: "referredMobile",
        header: "Referred Mobile",
        cell: ({ row }) => {
          const raw = row.original.referredUser.phone || "";
          const formatted = formatDisplayPhone(raw);
          const clean10 = cleanPhoneDigits(raw).slice(-10);
          const valid = clean10.length === 10;

          return (
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <span className="text-foreground">{formatted || raw || "—"}</span>
              {valid ? (
                <a
                  href={`https://wa.me/91${clean10}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded p-0.5 text-emerald-500 transition-colors hover:bg-emerald-500/10 hover:text-emerald-400"
                  title="Chat with Referred Player on WhatsApp"
                  onClick={(e) => e.stopPropagation()}
                >
                  <IconBrandWhatsapp className="size-3.5" />
                </a>
              ) : null}
            </div>
          );
        },
        enableSorting: false,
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
        cell: ({ row }) => {
          const st = row.original.status;
          const cl =
            st === "success"
              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
              : st === "active"
                ? "bg-blue-500/10 text-blue-500 border-blue-500/20"
                : "bg-amber-500/10 text-amber-500 border-amber-500/20";
          return (
            <Badge
              variant="outline"
              className={`${cl} capitalize`}
            >
              {st}
            </Badge>
          );
        },
      },
      {
        id: "created_at",
        accessorKey: "createdAt",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Joined Date"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono whitespace-nowrap text-muted-foreground">
            {new Date(row.original.createdAt).toLocaleString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })}
          </span>
        ),
      },
    ],
    [page, limit],
  );

  const table = useReactTable({
    data: items,
    columns,
    state: { sorting, rowPinning },
    enableRowPinning: true,
    enableColumnPinning: true,
    manualSorting: true,
    onRowPinningChange: setRowPinning,
    onSortingChange: handleSortingChange,
    getCoreRowModel: coreRowModel,
    getRowId,
  });

  return (
    <AdvanceDataTable
      table={table}
      isLoading={isLoading}
      emptyTitle="No referrals found"
      topPagination={topPagination}
      tableControls={<TableViewOptions table={table} />}
    />
  );
}
