"use client";

import { IconRotate, IconSearch, IconX } from "@tabler/icons-react";
import type {
  BetSession,
  GameType,
  WinningStatus,
} from "@repo/markets/types";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import {
  GAME_OPTIONS,
  SESSION_OPTIONS,
  STATUS_OPTIONS,
} from "./admin-bids-filter-constants";

export interface MarketSelectOption {
  value: string;
  label: string;
}

export interface AdminBidsFilterBarProps {
  search: string;
  onSearchChange: (v: string) => void;
  marketId: string;
  onMarketChange: (v: string) => void;
  marketOptions: MarketSelectOption[];
  gameType: GameType | "all";
  onGameTypeChange: (v: GameType | "all") => void;
  session: BetSession | "all";
  onSessionChange: (v: BetSession | "all") => void;
  winStatus: WinningStatus | "all";
  onWinStatusChange: (v: WinningStatus | "all") => void;
  onReset: () => void;
}

export function AdminBidsFilterBar({
  search,
  onSearchChange,
  marketId,
  onMarketChange,
  marketOptions,
  gameType,
  onGameTypeChange,
  session,
  onSessionChange,
  winStatus,
  onWinStatusChange,
  onReset,
}: AdminBidsFilterBarProps) {
  const selectedMarketLabel =
    marketOptions.find((o) => o.value === marketId)?.label ?? "All Markets";
  const selectedGameLabel =
    GAME_OPTIONS.find((o) => o.value === gameType)?.label ?? "All Games";
  const selectedSessionLabel =
    SESSION_OPTIONS.find((o) => o.value === session)?.label ?? "All Sessions";
  const selectedStatusLabel =
    STATUS_OPTIONS.find((o) => o.value === winStatus)?.label ?? "All Statuses";

  return (
    <div className="space-y-3 rounded-xl border border-border/70 bg-card p-3.5 shadow-2xs">
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <IconSearch className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search bids"
            className="h-9 pr-8 pl-9 text-xs"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <IconX className="size-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
          <div className="flex-1 sm:w-44 sm:shrink-0">
            <Select
              value={marketId}
              onValueChange={(v) => onMarketChange(v ?? "all")}
            >
              <SelectTrigger className="h-9 w-full text-xs">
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
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReset}
            className="h-9 cursor-pointer gap-1 border border-border px-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <IconRotate className="size-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Select
          value={gameType}
          onValueChange={(v) => onGameTypeChange(v as GameType | "all")}
        >
          <SelectTrigger className="h-8.5 w-full text-xs">
            <SelectValue>{selectedGameLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {GAME_OPTIONS.map((opt) => (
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
          value={session}
          onValueChange={(v) => onSessionChange(v as BetSession | "all")}
        >
          <SelectTrigger className="h-8.5 w-full text-xs">
            <SelectValue>{selectedSessionLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {SESSION_OPTIONS.map((opt) => (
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
          value={winStatus}
          onValueChange={(v) => onWinStatusChange(v as WinningStatus | "all")}
        >
          <SelectTrigger className="h-8.5 w-full text-xs">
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
  );
}

