"use client";

import * as React from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { IconExternalLink } from "@tabler/icons-react";
import { PhoneLink } from "@repo/common/components/phone-link";
import type { PreviewEvaluatedBet } from "@repo/markets/types";
import { formatRupees } from "@repo/transactions/utils";
import {
  RowPinButton,
  TableColumnHeader,
} from "@repo/ui/components/data-table";
import { Badge } from "@repo/ui/components/ui/badge";

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export function getResultBetsColumns(
  pageIndex: number,
  pageSize: number,
): ColumnDef<PreviewEvaluatedBet>[] {
  return [
    {
      id: "pin",
      header: () => <span className="sr-only">Pin</span>,
      cell: ({ row }) => <RowPinButton row={row} />,
      enableSorting: false,
      size: 36,
    },
    {
      id: "record_no",
      header: "#",
      cell: ({ row }) => (
        <span className="block w-6 text-center font-mono text-xs text-muted-foreground">
          {pageIndex * pageSize + row.index + 1}
        </span>
      ),
      enableSorting: false,
      size: 44,
    },
    {
      id: "playerName",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="User Name"
        />
      ),
      accessorFn: (row) => row.userName || "Player",
      cell: ({ row }) => {
        const bet = row.original;
        return (
          <Link
            href={`/user/detail?id=${encodeURIComponent(bet.authId)}`}
            target="_blank"
            className="inline-flex max-w-[160px] items-center gap-1 truncate text-xs font-semibold text-primary hover:underline"
          >
            <span className="truncate">{bet.userName || "Player"}</span>
            <IconExternalLink className="size-2.5 shrink-0 opacity-60" />
          </Link>
        );
      },
    },
    {
      id: "playerMobile",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Phone Number"
        />
      ),
      accessorFn: (row) => row.userPhone || "",
      cell: ({ row }) => <PhoneLink phone={row.original.userPhone} />,
    },
    {
      id: "game",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Game"
        />
      ),
      accessorFn: (row) => row.gameName,
      cell: ({ row }) => (
        <span className="text-xs font-medium text-foreground">
          {row.original.gameName}
        </span>
      ),
    },
    {
      id: "session",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Session"
          className="justify-center"
        />
      ),
      accessorFn: (row) => row.session || "",
      cell: ({ row }) => {
        const s = row.original.session;
        if (!s) {
          return (
            <span className="block text-center text-xs text-muted-foreground">
              —
            </span>
          );
        }
        return (
          <div className="text-center">
            <span
              className={`inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                s === "open"
                  ? "bg-amber-500/15 text-amber-500"
                  : "bg-sky-500/15 text-sky-500"
              }`}
            >
              {s}
            </span>
          </div>
        );
      },
      size: 80,
    },
    {
      id: "selection",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Selection"
          className="justify-center"
        />
      ),
      accessorFn: (row) =>
        row.secondaryOption
          ? `${row.primaryOption} × ${row.secondaryOption}`
          : row.primaryOption,
      cell: ({ row }) => (
        <div className="text-center">
          <span className="rounded border border-primary/20 bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary">
            {row.original.secondaryOption
              ? `${row.original.primaryOption} × ${row.original.secondaryOption}`
              : row.original.primaryOption}
          </span>
        </div>
      ),
    },
    {
      id: "stake",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Stake"
          className="justify-end"
        />
      ),
      accessorFn: (row) => row.amount,
      sortDescFirst: true,
      cell: ({ row }) => (
        <span className="block text-right font-mono text-xs font-bold text-foreground">
          {formatRupees(row.original.amount)}
        </span>
      ),
    },
    {
      id: "outcome",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Outcome"
          className="justify-end"
        />
      ),
      accessorFn: (row) => row.potentialPayout,
      cell: ({ row }) => {
        const bet = row.original;
        const isWin = bet.simulatedStatus === "win" || bet.winStatus === "win";
        const actualWinAmount =
          bet.winAmount > 0 ? bet.winAmount : bet.potentialPayout;
        return (
          <div className="text-right font-mono text-xs font-bold">
            {isWin ? (
              <span className="text-emerald-500">
                +{formatRupees(actualWinAmount)}
              </span>
            ) : bet.simulatedStatus === "lost" ? (
              <span className="text-muted-foreground">₹0</span>
            ) : (
              <span className="font-medium text-purple-400">
                {formatRupees(bet.potentialPayout)}
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: "status",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Status"
          className="justify-center"
        />
      ),
      accessorFn: (row) => row.simulatedStatus,
      cell: ({ row }) => (
        <div className="text-center">
          <Badge
            variant="outline"
            className={`text-[10px] font-bold capitalize ${
              row.original.simulatedStatus === "win"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                : row.original.simulatedStatus === "lost"
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-500"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-500"
            }`}
          >
            {row.original.simulatedStatus === "unknown"
              ? "pending"
              : row.original.simulatedStatus}
          </Badge>
        </div>
      ),
      size: 90,
    },
    {
      id: "createdAt",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Bet Date & Time"
          className="justify-end"
        />
      ),
      accessorFn: (row) => row.createdAt,
      sortDescFirst: true,
      cell: ({ row }) => {
        const d = new Date(row.original.createdAt);
        return (
          <span className="block text-right font-mono text-xs whitespace-nowrap text-muted-foreground">
            {Number.isNaN(d.getTime())
              ? row.original.createdAt
              : dateTimeFormatter.format(d)}
          </span>
        );
      },
    },
  ];
}
