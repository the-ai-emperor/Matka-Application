"use client";

import * as React from "react";
import type { GameType } from "@repo/markets/types";
import { Input } from "@repo/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import { ToggleSwitch } from "@/features/admin/components/toggle-switch";

export interface SelectOption {
  value: string;
  label: string;
}

interface GameRateFormFieldsProps {
  marketId: string | null;
  setMarketId: (id: string | null) => void;
  marketOptions: SelectOption[];
  gameType: GameType;
  onTypeChange: (type: string) => void;
  typeOptions: SelectOption[];
  baseValue: number;
  setBaseValue: (v: number) => void;
  rateValue: number;
  setRateValue: (v: number) => void;
  isFeatured: boolean;
  setIsFeatured: (v: boolean) => void;
}

export function GameRateFormFields({
  marketId,
  setMarketId,
  marketOptions,
  gameType,
  onTypeChange,
  typeOptions,
  baseValue,
  setBaseValue,
  rateValue,
  setRateValue,
  isFeatured,
  setIsFeatured,
}: GameRateFormFieldsProps) {
  const currentMarketValue = marketId || "default";
  const selectedMarketLabel =
    marketOptions.find((opt) => opt.value === currentMarketValue)?.label ??
    "Market Default";
  const selectedTypeLabel =
    typeOptions.find((opt) => opt.value === gameType)?.label ?? gameType;

  return (
    <>
      <div className="space-y-1">
        <label className="font-semibold text-foreground">Market</label>
        <Select
          value={currentMarketValue}
          items={marketOptions}
          onValueChange={(val) => {
            if (!val) return;
            setMarketId(val === "default" ? null : val);
          }}
        >
          <SelectTrigger
            size="sm"
            className="h-8 w-full text-xs"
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
      </div>

      <div className="space-y-1">
        <label className="font-semibold text-foreground">Type</label>
        <Select
          value={gameType}
          items={typeOptions}
          onValueChange={(val) => {
            if (val) onTypeChange(val);
          }}
        >
          <SelectTrigger
            size="sm"
            className="h-8 w-full text-xs"
          >
            <SelectValue>{selectedTypeLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {typeOptions.map((opt) => (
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

      <div className="grid grid-cols-2 gap-2.5">
        <div className="space-y-1">
          <label className="font-semibold text-foreground">
            Base Value (₹)
          </label>
          <Input
            type="number"
            min="1"
            value={baseValue}
            onChange={(e) => setBaseValue(Number(e.target.value))}
            required
          />
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-foreground">
            Rate Value (₹)
          </label>
          <Input
            type="number"
            min="1"
            value={rateValue}
            onChange={(e) => setRateValue(Number(e.target.value))}
            required
          />
        </div>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <ToggleSwitch
          checked={isFeatured}
          onChange={setIsFeatured}
          activeColor="bg-amber-500"
          ariaLabel="Is Featured"
        />
        <span className="font-semibold text-foreground">Is Featured</span>
      </div>
    </>
  );
}
