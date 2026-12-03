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

export interface FilterOption {
  value: string;
  label: string;
}

export interface GameRatesFilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusChange: (val: string) => void;
  marketFilter: string;
  onMarketChange: (val: string) => void;
  marketOptions: FilterOption[];
  gameTypeFilter: string;
  onGameTypeChange: (val: string) => void;
  gameTypeOptions: FilterOption[];
}

const STATUS_OPTIONS: FilterOption[] = [
  { value: "all", label: "All Statuses" },
  { value: "active", label: "Active Only" },
  { value: "disabled", label: "Disabled Only" },
  { value: "featured", label: "Featured Only" },
];

export function GameRatesFilterBar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  marketFilter,
  onMarketChange,
  marketOptions,
  gameTypeFilter,
  onGameTypeChange,
  gameTypeOptions,
}: GameRatesFilterBarProps) {
  const selectedMarketLabel =
    marketOptions.find((opt) => opt.value === marketFilter)?.label ??
    "All Scopes";
  const selectedGameTypeLabel =
    gameTypeOptions.find((opt) => opt.value === gameTypeFilter)?.label ??
    "All Game Types";
  const selectedStatusLabel =
    STATUS_OPTIONS.find((opt) => opt.value === statusFilter)?.label ??
    "All Statuses";

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-card p-3">
      <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <IconSearch className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-8 bg-card pl-9 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {marketOptions.length > 0 ? (
            <Select
              value={marketFilter}
              items={marketOptions}
              onValueChange={(val) => {
                if (val) onMarketChange(val);
              }}
            >
              <SelectTrigger
                size="sm"
                className="h-8 min-w-[150px] text-xs"
              >
                <SelectValue>{selectedMarketLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {marketOptions.map((opt) => (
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
          ) : null}

          <Select
            value={gameTypeFilter}
            items={gameTypeOptions}
            onValueChange={(val) => {
              if (val) onGameTypeChange(val);
            }}
          >
            <SelectTrigger
              size="sm"
              className="h-8 min-w-[130px] text-xs"
            >
              <SelectValue>{selectedGameTypeLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {gameTypeOptions.map((opt) => (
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

          <Select
            value={statusFilter}
            items={STATUS_OPTIONS}
            onValueChange={(val) => {
              if (val) onStatusChange(val);
            }}
          >
            <SelectTrigger
              size="sm"
              className="h-8 min-w-[120px] text-xs"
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
        </div>
      </div>
    </div>
  );
}
