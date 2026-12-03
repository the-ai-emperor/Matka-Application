"use client";

import * as React from "react";
import { IconSearch } from "@tabler/icons-react";
import { Input } from "@repo/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";

export interface MarketsFilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusChange: (val: string) => void;
  columnSelector?: React.ReactNode;
}

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "running", label: "Running" },
  { value: "opened", label: "Opened" },
  { value: "closed", label: "Closed" },
  { value: "holiday", label: "Holiday Today" },
  { value: "inactive", label: "Inactive" },
] as const;

export function MarketsFilterBar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  columnSelector,
}: MarketsFilterBarProps) {
  const selectedStatusLabel =
    STATUS_OPTIONS.find((opt) => opt.value === statusFilter)?.label ??
    "All Statuses";

  return (
    <div className="flex shrink-0 flex-col items-stretch justify-between gap-2.5 rounded-xl border border-border bg-card p-2.5 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <IconSearch className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-8 bg-card pl-9 text-xs"
        />
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Select
          value={statusFilter}
          items={STATUS_OPTIONS}
          onValueChange={(val) => {
            if (val) onStatusChange(val);
          }}
        >
          <SelectTrigger
            size="sm"
            className="h-8 min-w-[140px] text-xs"
          >
            <SelectValue>{selectedStatusLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {STATUS_OPTIONS.map((opt) => (
                <SelectItem
                  key={opt.value}
                  value={opt.value}
                >
                  {opt.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        {columnSelector}
      </div>
    </div>
  );
}
