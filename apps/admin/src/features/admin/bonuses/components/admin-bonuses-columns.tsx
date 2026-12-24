"use client";

import * as React from "react";
import Link from "next/link";
import { type ColumnDef } from "@tanstack/react-table";
import {
  IconExternalLink,
  IconPencil,
  IconRoute,
  IconTrash,
} from "@tabler/icons-react";
import type { BonusItem } from "@repo/bonuses/types";
import {
  RowPinButton,
  TableColumnHeader,
} from "@repo/ui/components/data-table";
import { Button } from "@repo/ui/components/ui/button";
import { ToggleSwitch } from "@/features/admin/components/toggle-switch";
import { BonusKindBadge } from "@repo/bonuses/components/bonus-kind-badge";

const IN_NUM_FMT = new Intl.NumberFormat("en-IN");

export function getBonusColumns(
  onEdit: (item: BonusItem) => void,
  onToggle: (item: BonusItem) => void,
  onToggleFeatured: (item: BonusItem) => void,
  onDelete: (item: BonusItem) => void,
): ColumnDef<BonusItem>[] {
  return [
    {
      id: "pin",
      header: () => <span className="sr-only">Pin</span>,
      cell: ({ row }) => <RowPinButton row={row} />,
      enableSorting: false,
      size: 34,
    },
    {
      accessorKey: "id",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="ID"
        />
      ),
      cell: ({ row }) => (
        <Link
          href={`/bonuses/detail?id=${encodeURIComponent(row.original.id)}`}
          className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-primary hover:underline"
        >
          <span>#{row.original.id.slice(0, 8)}</span>
          <IconExternalLink className="size-3 opacity-60" />
        </Link>
      ),
      size: 95,
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Campaign Name"
        />
      ),
      cell: ({ row }) => (
        <span className="text-xs font-semibold text-foreground">
          {row.original.name}
        </span>
      ),
    },
    {
      id: "market",
      header: "Market",
      cell: ({ row }) => {
        if (!row.original.marketId) {
          return (
            <span className="text-[11px] text-muted-foreground">
              All Markets
            </span>
          );
        }
        const label = row.original.marketName || "Market Special";
        return (
          <Link
            href={`/markets/detail?id=${encodeURIComponent(row.original.marketId)}`}
            className="inline-flex max-w-[140px] items-center gap-1 truncate rounded border border-amber-500/20 bg-amber-500/10 px-1.5 py-0.5 text-[11px] font-semibold text-amber-500 hover:underline"
            title={label}
          >
            <span className="truncate">{label}</span>
          </Link>
        );
      },
    },
    {
      accessorKey: "kind",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Type"
        />
      ),
      cell: ({ row }) => (
        <BonusKindBadge
          kind={row.original.kind}
          showDot={false}
        />
      ),
    },
    {
      accessorKey: "bonusAmountRupees",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Reward"
        />
      ),
      cell: ({ row }) => (
        <span className="font-mono text-xs font-bold text-emerald-500">
          ₹{IN_NUM_FMT.format(row.original.bonusAmountRupees)}
        </span>
      ),
    },
    {
      id: "condition",
      header: "Condition",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.original.minTriggerAmountRupees > 0
            ? `Min: ₹${IN_NUM_FMT.format(row.original.minTriggerAmountRupees)}`
            : "None"}
        </span>
      ),
    },
    {
      accessorKey: "claimLimit",
      header: "Limit",
      cell: ({ row }) => (
        <span className="text-xs font-medium text-foreground">
          {row.original.claimLimit
            ? `${row.original.claimLimit}x`
            : "Unlimited"}
        </span>
      ),
    },
    {
      id: "routes",
      header: "Routes",
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1 rounded border border-border/50 bg-muted/60 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
          <IconRoute className="size-3" />
          {row.original.showAt?.length || 0}
        </span>
      ),
    },
    {
      accessorKey: "isFeatured",
      header: "Featured",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <ToggleSwitch
            checked={row.original.isFeatured}
            onChange={() => onToggleFeatured(row.original)}
            size="sm"
            ariaLabel={`Toggle featured ${row.original.name}`}
          />
          <span
            className={`text-[11px] font-semibold ${row.original.isFeatured ? "text-amber-500" : "text-muted-foreground"}`}
          >
            {row.original.isFeatured ? "Yes" : "No"}
          </span>
        </div>
      ),
      size: 95,
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <ToggleSwitch
            checked={row.original.isActive}
            onChange={() => onToggle(row.original)}
            size="sm"
            ariaLabel={`Toggle ${row.original.name}`}
          />
          <span
            className={`text-[11px] font-semibold ${row.original.isActive ? "text-emerald-500" : "text-muted-foreground"}`}
          >
            {row.original.isActive ? "Active" : "Inactive"}
          </span>
        </div>
      ),
      size: 110,
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="size-7 cursor-pointer p-0 text-muted-foreground hover:text-foreground"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(row.original);
            }}
            title="Edit Campaign"
          >
            <IconPencil className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="xs"
            className="h-7 cursor-pointer gap-1 px-2 text-xs"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(row.original);
            }}
            title="Delete Campaign"
          >
            <IconTrash className="size-3" />
            <span>Delete</span>
          </Button>
        </div>
      ),
      size: 115,
    },
  ];
}
