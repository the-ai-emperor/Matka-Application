"use client";

import * as React from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import {
  IconClock,
  IconEdit,
  IconExternalLink,
  IconTrash,
} from "@tabler/icons-react";
import type {
  Market,
  MarketHoliday,
  MarketResultSummary,
} from "@repo/markets/types";
import { computeMarketStatus } from "@repo/markets/utils";
import {
  RowPinButton,
  TableColumnHeader,
} from "@repo/ui/components/data-table";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import { ToggleSwitch } from "@/features/admin/components/toggle-switch";

interface CreateMarketsColumnsOptions {
  holidays: MarketHoliday[];
  resultsMap?: Record<string, MarketResultSummary>;
  onToggleActive: (id: string, isActive: boolean) => void;
  onToggleHoliday: (id: string, isHoliday: boolean) => void;
  onEdit: (m: Market) => void;
  onDelete: (m: Market) => void;
}

export function createMarketsColumns({
  holidays,
  resultsMap,
  onToggleActive,
  onToggleHoliday,
  onEdit,
  onDelete,
}: CreateMarketsColumnsOptions): ColumnDef<Market>[] {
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
      id: "record_no",
      header: "#",
      cell: ({ row }) => (
        <span className="block w-6 text-center font-mono text-xs text-muted-foreground">
          {row.index + 1}
        </span>
      ),
      enableSorting: false,
      size: 44,
    },
    {
      id: "name",
      accessorKey: "name",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Market Name"
        />
      ),
      cell: ({ row }) => (
        <Link
          href={`/markets/detail?id=${encodeURIComponent(row.original.id)}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          title={row.original.name}
        >
          <span>{row.original.name}</span>
          <IconExternalLink className="size-3 shrink-0 opacity-60" />
        </Link>
      ),
    },
    {
      id: "openingTime",
      accessorKey: "openingTime",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Open Time"
        />
      ),
      cell: ({ row }) => (
        <span className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
          <IconClock className="size-3 shrink-0 text-primary" />
          {row.original.openingTime}
        </span>
      ),
    },
    {
      id: "closingTime",
      accessorKey: "closingTime",
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Close Time"
        />
      ),
      cell: ({ row }) => (
        <span className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
          <IconClock className="size-3 shrink-0 text-primary" />
          {row.original.closingTime}
        </span>
      ),
    },
    {
      id: "status",
      accessorFn: (row) =>
        computeMarketStatus(row, holidays, resultsMap?.[row.id]).statusLabel,
      header: ({ column }) => (
        <TableColumnHeader
          column={column}
          title="Status"
        />
      ),
      cell: ({ row }) => {
        const computed = computeMarketStatus(
          row.original,
          holidays,
          resultsMap?.[row.original.id],
        );
        const cl = computed.isTodayHoliday
          ? "bg-purple-500/10 text-purple-400 border-purple-500/20"
          : computed.status === "inactive" || !row.original.isActive
            ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
            : computed.status === "running"
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
              : computed.status === "opened" || computed.status === "open"
                ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                : "bg-rose-500/10 text-rose-400 border-rose-500/20";
        return (
          <Badge
            variant="outline"
            className={`${cl} text-[10px]`}
          >
            {computed.statusLabel}
          </Badge>
        );
      },
    },
    {
      id: "weeklyOff",
      header: "Weekly Off",
      cell: ({ row }) => {
        const off = row.original.weeklyHolidays || [];
        if (off.length === 0) {
          return (
            <span className="text-[11px] text-muted-foreground">None</span>
          );
        }
        return (
          <div className="flex flex-wrap gap-1">
            {off.map((d: string) => (
              <span
                key={d}
                className="rounded border border-amber-500/20 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[9px] text-amber-400 uppercase"
              >
                {d.slice(0, 3)}
              </span>
            ))}
          </div>
        );
      },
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
      id: "isHoliday",
      header: "Holiday",
      cell: ({ row }) => (
        <ToggleSwitch
          checked={row.original.isHoliday}
          onChange={(c) => onToggleHoliday(row.original.id, c)}
          activeColor="bg-rose-500"
          ariaLabel="Toggle Holiday"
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
            title="Edit"
          >
            <IconEdit className="size-3 text-primary" />
            <span>Edit</span>
          </Button>
          <Button
            size="xs"
            variant="destructive"
            onClick={() => onDelete(row.original)}
            className="h-7 cursor-pointer gap-1 border-destructive/30 px-2 text-xs font-semibold"
            title="Delete"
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
