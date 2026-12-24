"use client";

import Link from "next/link";
import { type ColumnDef } from "@tanstack/react-table";
import { IconExternalLink } from "@tabler/icons-react";
import type { BonusClaimItem } from "@repo/bonuses/types";
import { PhoneLink } from "@repo/common/components/phone-link";
import {
  RowPinButton,
  TableColumnHeader,
} from "@repo/ui/components/data-table";

const IN_NUM_FMT = new Intl.NumberFormat("en-IN");

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export const bonusClaimsColumns: ColumnDef<BonusClaimItem>[] = [
  {
    id: "pin",
    header: () => <span className="sr-only">Pin</span>,
    cell: ({ row }) => <RowPinButton row={row} />,
    enableSorting: false,
    size: 34,
  },
  {
    id: "record_no",
    header: "#",
    cell: ({ row }) => (
      <span className="block w-6 text-center font-mono text-xs text-muted-foreground">
        {row.index + 1}
      </span>
    ),
    enableSorting: false,
    size: 40,
  },
  {
    accessorKey: "id",
    header: ({ column }) => (
      <TableColumnHeader
        column={column}
        title="Claim ID"
      />
    ),
    cell: ({ row }) => (
      <span className="font-mono text-xs text-muted-foreground">
        #{row.original.id.slice(0, 8)}
      </span>
    ),
    size: 90,
  },
  {
    accessorKey: "userName",
    header: ({ column }) => (
      <TableColumnHeader
        column={column}
        title="User Name"
      />
    ),
    cell: ({ row }) => (
      <Link
        href={`/user/detail?id=${encodeURIComponent(row.original.authId)}`}
        className="inline-flex max-w-[140px] items-center gap-1 truncate text-xs font-semibold text-primary hover:underline"
      >
        <span className="truncate">{row.original.userName || "Player"}</span>
        <IconExternalLink className="size-3 shrink-0 opacity-60" />
      </Link>
    ),
  },
  {
    accessorKey: "userPhone",
    header: ({ column }) => (
      <TableColumnHeader
        column={column}
        title="Phone Number"
      />
    ),
    cell: ({ row }) => <PhoneLink phone={row.original.userPhone} />,
  },
  {
    accessorKey: "amountRupees",
    header: ({ column }) => (
      <TableColumnHeader
        column={column}
        title="Reward"
      />
    ),
    cell: ({ row }) => (
      <span className="font-mono text-xs font-bold whitespace-nowrap text-emerald-500">
        +₹{IN_NUM_FMT.format(row.original.amountRupees)}
      </span>
    ),
  },
  {
    accessorKey: "refId",
    header: "Trigger Event",
    cell: ({ row }) => {
      const { refId, bonusKind } = row.original;
      if (!refId || refId.startsWith("welcome:")) {
        return (
          <span className="font-mono text-xs text-muted-foreground">
            Automatic
          </span>
        );
      }
      if (bonusKind === "first_deposit" || bonusKind === "min_deposit_amount") {
        return (
          <Link
            href={`/transactions/detail?id=${encodeURIComponent(refId)}`}
            className="inline-flex items-center gap-1 font-mono text-xs text-primary hover:underline"
            title="View Qualifying Deposit Transaction"
          >
            <span>#{refId.slice(0, 8)}</span>
            <IconExternalLink className="size-3 opacity-60" />
          </Link>
        );
      }
      if (bonusKind === "referral" || bonusKind === "referred") {
        return (
          <Link
            href={`/user/detail?id=${encodeURIComponent(refId)}`}
            className="inline-flex items-center gap-1 font-mono text-xs text-primary hover:underline"
            title="View Related User"
          >
            <span>#{refId.slice(0, 8)}</span>
            <IconExternalLink className="size-3 opacity-60" />
          </Link>
        );
      }
      return (
        <span className="font-mono text-xs text-muted-foreground">
          #{refId.slice(0, 8)}
        </span>
      );
    },
  },
  {
    id: "transaction",
    header: "Bonus Transaction",
    cell: ({ row }) => {
      const txId = row.original.transactionId;
      if (!txId) {
        return (
          <span className="font-mono text-xs text-muted-foreground">—</span>
        );
      }
      return (
        <Link
          href={`/transactions/detail?id=${encodeURIComponent(txId)}`}
          className="inline-flex items-center gap-1 font-mono text-xs text-primary hover:underline"
          title="View Bonus Transaction"
        >
          <span>#{txId.slice(0, 8)}</span>
          <IconExternalLink className="size-3 opacity-60" />
        </Link>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: ({ column }) => (
      <TableColumnHeader
        column={column}
        title="Date / Time"
      />
    ),
    cell: ({ row }) => (
      <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">
        {dateTimeFormatter.format(new Date(row.original.createdAt))}
      </span>
    ),
  },
];
