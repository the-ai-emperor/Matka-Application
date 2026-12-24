"use client";

import * as React from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { IconEdit, IconExternalLink, IconTrash } from "@tabler/icons-react";
import type { GameRate } from "@repo/markets/types";
import {
  compareGameRates,
  formatIndianNumber,
  getEffectiveMultiplier,
} from "@repo/markets/utils";
import {
  RowPinButton,
  TableColumnHeader,
} from "@repo/ui/components/data-table";
import { Button } from "@repo/ui/components/ui/button";
import { ToggleSwitch } from "@/features/admin/components/toggle-switch";

export interface CreateGameRatesColumnsProps {
  onToggleActive: (id: string, isActive: boolean) => void;
  onToggleFeatured: (id: string, isFeatured: boolean) => void;
  onEdit: (rate: GameRate) => void;
  onDelete: (rate: GameRate) => void;
}

export function createGameRatesColumns({
  onToggleActive,
  onToggleFeatured,
  onEdit,
  onDelete,
}: CreateGameRatesColumnsProps): ColumnDef<GameRate>[] {
  return [
    {
      id: "pin",
      header: () => <span className="sr-only">Pin</span>,
      cell: ({ row }) => <RowPinButton row={row} />,
      enableSorting: false,
      enableHiding: false,
      size: 36,
    },
    {
      id: "id",
      accessorKey: "id",
      header: "Rate ID",
      cell: ({ row }) => (
        <Link
          href={`/game-rates/detail?id=${encodeURIComponent(row.original.id)}`}
          className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-primary hover:underline"
        >
          <span>{row.original.id.slice(0, 8)}</span>
          <IconExternalLink className="size-3 shrink-0 opacity-60" />
        </Link>
      ),
      enableSorting: false,
    },
    {
      id: "gameName",
      accessorKey: "gameName",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Game Name"
        />
      ),
      sortingFn: (rowA, rowB) => compareGameRates(rowA.original, rowB.original),
      cell: ({ row }) => (
        <span className="block text-xs font-bold text-foreground">
          {row.original.gameName}
        </span>
      ),
    },
    {
      id: "scope",
      header: "Market Scope",
      cell: ({ row }) => {
        const r = row.original;
        if (!r.marketName) {
          return (
            <span className="rounded border border-blue-500/20 bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-blue-400">
              Default
            </span>
          );
        }
        return (
          <span className="inline-block rounded border border-purple-500/20 bg-purple-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-purple-400">
            {r.marketName}
          </span>
        );
      },
      enableSorting: false,
    },
    {
      id: "baseValue",
      accessorKey: "baseValue",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Base Rate"
        />
      ),
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold text-muted-foreground">
          ₹{formatIndianNumber(row.original.baseValue)}
        </span>
      ),
    },
    {
      id: "rateValue",
      accessorKey: "rateValue",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Payout Rate"
        />
      ),
      cell: ({ row }) => (
        <span className="font-mono text-xs font-bold text-primary">
          ₹{formatIndianNumber(row.original.rateValue)}
        </span>
      ),
    },
    {
      id: "multiplier",
      header: "Multiplier",
      cell: ({ row }) => (
        <span className="inline-flex items-center rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-xs font-bold text-emerald-500">
          {getEffectiveMultiplier(
            row.original.baseValue,
            row.original.rateValue,
          )}
          x
        </span>
      ),
      enableSorting: false,
    },
    {
      id: "isFeatured",
      header: "Featured",
      cell: ({ row }) => (
        <ToggleSwitch
          checked={row.original.isFeatured}
          onChange={(c) => onToggleFeatured(row.original.id, c)}
          activeColor="bg-amber-500"
          ariaLabel="Toggle Featured"
        />
      ),
      enableSorting: false,
    },
    {
      id: "isActive",
      header: "Active",
      cell: ({ row }) => (
        <ToggleSwitch
          checked={row.original.isActive}
          onChange={(c) => onToggleActive(row.original.id, c)}
          activeColor="bg-emerald-500"
          ariaLabel="Toggle Active"
        />
      ),
      enableSorting: false,
    },
    {
      id: "actions",
      header: () => <span>Actions</span>,
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Button
            size="xs"
            variant="outline"
            onClick={() => onEdit(row.original)}
            className="h-7 cursor-pointer gap-1 px-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
            title="Edit Rate"
          >
            <IconEdit className="size-3 text-primary" />
            <span>Edit</span>
          </Button>
          <Button
            size="xs"
            variant="destructive"
            onClick={() => onDelete(row.original)}
            className="h-7 cursor-pointer gap-1 border-destructive/30 px-2 text-xs font-semibold"
            title="Delete Rate"
          >
            <IconTrash className="size-3" />
            <span>Delete</span>
          </Button>
        </div>
      ),
      enableSorting: false,
    },
  ];
}
