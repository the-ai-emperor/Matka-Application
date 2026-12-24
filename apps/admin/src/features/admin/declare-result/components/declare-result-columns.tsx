"use client";

import * as React from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { IconEdit, IconExternalLink, IconTrash } from "@tabler/icons-react";
import { PhoneLink } from "@repo/common/components/phone-link";
import type { PreviewEvaluatedBet } from "@repo/markets/types";
import { formatRupees } from "@repo/transactions/utils";
import {
  RowPinButton,
  TableColumnHeader,
} from "@repo/ui/components/data-table";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export interface GetDeclareResultColumnsOptions {
  onEdit?: (bet: PreviewEvaluatedBet) => void;
  onDelete?: (bet: PreviewEvaluatedBet) => void;
  page?: number;
  limit?: number;
}

export function getDeclareResultColumns(
  options: GetDeclareResultColumnsOptions = {},
): ColumnDef<PreviewEvaluatedBet>[] {
  const { onEdit, onDelete, page = 1, limit = 25 } = options;

  const cols: ColumnDef<PreviewEvaluatedBet>[] = [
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
          {(page - 1) * limit + row.index + 1}
        </span>
      ),
      enableSorting: false,
      size: 44,
    },
    {
      id: "playerName",
      accessorKey: "userName",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Player Name"
        />
      ),
      cell: ({ row }) => {
        const b = row.original;
        return (
          <div className="flex min-w-0 items-center gap-1.5">
            <Link
              href={`/user/detail?id=${encodeURIComponent(b.authId)}`}
              className="inline-flex items-center gap-1 truncate text-xs font-bold text-primary hover:underline sm:text-sm"
            >
              <span className="truncate">{b.userName || "Player"}</span>
              <IconExternalLink className="size-3 shrink-0 opacity-60" />
            </Link>
          </div>
        );
      },
    },
    {
      id: "playerMobile",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Mobile Number"
        />
      ),
      cell: ({ row }) => <PhoneLink phone={row.original.userPhone} />,
      enableSorting: false,
    },
    {
      id: "game",
      accessorKey: "gameName",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Game Type"
        />
      ),
      cell: ({ row }) => (
        <span className="text-xs font-bold text-foreground">
          {row.original.gameName}
        </span>
      ),
    },
    {
      id: "session",
      accessorKey: "session",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Session"
        />
      ),
      cell: ({ row }) =>
        row.original.session ? (
          <Badge
            variant="outline"
            className="border-purple-500/20 bg-purple-500/10 text-[10px] text-purple-400 capitalize"
          >
            {row.original.session}
          </Badge>
        ) : (
          <span className="font-mono text-xs text-muted-foreground">—</span>
        ),
    },
    {
      id: "option",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Selection"
        />
      ),
      cell: ({ row }) => {
        const b = row.original;
        const opt = b.secondaryOption
          ? `${b.primaryOption} × ${b.secondaryOption}`
          : b.primaryOption;
        return (
          <span className="rounded border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary">
            {opt}
          </span>
        );
      },
      enableSorting: false,
    },
    {
      id: "stake",
      accessorFn: (row) => row.amount,
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Stake"
        />
      ),
      cell: ({ row }) => (
        <span className="font-mono text-xs font-bold text-foreground">
          {formatRupees(row.original.amount)}
        </span>
      ),
    },
    {
      id: "status",
      accessorKey: "simulatedStatus",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Outcome"
        />
      ),
      cell: ({ row }) => {
        const st = row.original.simulatedStatus;
        const cl =
          st === "win"
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
            : st === "lost"
              ? "border-rose-500/30 bg-rose-500/10 text-rose-500"
              : "border-amber-500/30 bg-amber-500/10 text-amber-500";
        return (
          <Badge
            variant="outline"
            className={`text-[10px] font-bold ${cl}`}
          >
            {st === "win" ? "Win" : st === "lost" ? "Lost" : "Pending"}
          </Badge>
        );
      },
    },
    {
      id: "payout",
      accessorFn: (row) => row.potentialPayout,
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Win / Potential"
        />
      ),
      cell: ({ row }) => {
        const isWin = row.original.simulatedStatus === "win";
        return (
          <span
            className={`font-mono text-xs font-bold ${
              isWin ? "font-black text-emerald-500" : "text-purple-400"
            }`}
          >
            {formatRupees(row.original.potentialPayout)}
          </span>
        );
      },
    },
    {
      id: "createdAt",
      accessorKey: "createdAt",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Bet Date & Time"
        />
      ),
      cell: ({ row }) => {
        const d = new Date(row.original.createdAt);
        return (
          <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">
            {Number.isNaN(d.getTime())
              ? row.original.createdAt
              : dateTimeFormatter.format(d)}
          </span>
        );
      },
    },
  ];

  if (onEdit || onDelete) {
    cols.push({
      id: "actions",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Actions"
        />
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          {onEdit && (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => onEdit(row.original)}
              className="h-6 cursor-pointer px-1.5 text-muted-foreground hover:text-foreground"
              title="Edit Bet"
            >
              <IconEdit className="size-3" />
            </Button>
          )}
          {onDelete && (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => onDelete(row.original)}
              className="h-6 cursor-pointer border-rose-500/30 px-1.5 text-rose-500 hover:bg-rose-500/10 hover:text-rose-600"
              title="Delete Bet"
            >
              <IconTrash className="size-3" />
            </Button>
          )}
        </div>
      ),
      enableSorting: false,
      size: 70,
    });
  }

  return cols;
}
