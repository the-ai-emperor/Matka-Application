"use client";

import * as React from "react";
import {
  BONUS_KINDS,
  BONUS_KIND_META,
  type BonusKind,
} from "@repo/bonuses/types";
import type { Market } from "@repo/markets/types";
import { Input } from "@repo/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import { BonusRouteSelector } from "./bonus-route-selector";

export interface BonusFormData {
  kind: BonusKind;
  name: string;
  about: string;
  bonusRupees: string;
  minTriggerRupees: string;
  claimLimit: string;
  validFrom: string;
  validTill: string;
  isActive: boolean;
  isFeatured: boolean;
  showAt: string[];
  marketId: string;
}

interface BonusFormFieldsProps {
  data: BonusFormData;
  markets: Market[];
  onChange: React.Dispatch<React.SetStateAction<BonusFormData>>;
}

export function BonusFormFields({
  data,
  markets,
  onChange,
}: BonusFormFieldsProps) {
  const showMinTrigger =
    data.kind === "min_bet_amount" || data.kind === "min_deposit_amount";
  const showMarketSelector =
    data.kind === "first_bet" || data.kind === "min_bet_amount";

  const update = (patch: Partial<BonusFormData>) =>
    onChange((prev) => ({ ...prev, ...patch }));

  const sortedMarkets = React.useMemo(
    () =>
      [...markets].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
      ),
    [markets],
  );

  const selectedKindLabel = BONUS_KIND_META[data.kind]?.label ?? data.kind;
  const selectedMarketLabel = data.marketId
    ? sortedMarkets.find((m) => m.id === data.marketId)?.name ||
      "Selected Market"
    : "All Markets (General Offer)";

  return (
    <div className="max-h-[66vh] space-y-3.5 overflow-y-auto pr-1">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="text-xs font-semibold text-foreground">
            Bonus Kind
          </label>
          <Select
            value={data.kind}
            onValueChange={(val) =>
              update({ kind: (val ?? "welcome") as BonusKind })
            }
          >
            <SelectTrigger className="mt-1 h-9 w-full text-xs">
              <SelectValue>{selectedKindLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {BONUS_KINDS.map((k) => (
                <SelectItem
                  key={k}
                  value={k}
                  className="text-xs"
                >
                  {BONUS_KIND_META[k].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-xs font-semibold text-foreground">
            Campaign Name
          </label>
          <Input
            value={data.name}
            onChange={(e) => update({ name: e.target.value })}
            className="mt-1 h-9 text-xs"
            required
          />
        </div>
      </div>

      {showMarketSelector && (
        <div>
          <label className="text-xs font-semibold text-foreground">
            Market{" "}
            <span className="font-normal text-muted-foreground">
              (Optional)
            </span>
          </label>
          <Select
            value={data.marketId || "__all__"}
            onValueChange={(val) =>
              update({ marketId: val === "__all__" || !val ? "" : val })
            }
          >
            <SelectTrigger className="mt-1 h-9 w-full text-xs">
              <SelectValue>{selectedMarketLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                value="__all__"
                className="text-xs"
              >
                All Markets (General Offer)
              </SelectItem>
              {sortedMarkets.map((m) => (
                <SelectItem
                  key={m.id}
                  value={m.id}
                  className="text-xs"
                >
                  {m.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div>
        <label className="text-xs font-semibold text-foreground">
          About / Terms
        </label>
        <textarea
          rows={3}
          value={data.about}
          onChange={(e) => update({ about: e.target.value })}
          className="mt-1 min-h-[56px] w-full resize-y rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>

      <div
        className={`grid grid-cols-1 gap-3 ${showMinTrigger ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
      >
        <div>
          <label className="text-xs font-semibold text-foreground">
            Bonus Amount (₹)
          </label>
          <Input
            type="number"
            min="1"
            value={data.bonusRupees}
            onChange={(e) => update({ bonusRupees: e.target.value })}
            className="mt-1 h-9 font-mono text-xs"
            required
          />
        </div>
        {showMinTrigger && (
          <div>
            <label className="text-xs font-semibold text-foreground">
              Min Trigger Amount (₹)
            </label>
            <Input
              type="number"
              min="1"
              value={data.minTriggerRupees}
              onChange={(e) => update({ minTriggerRupees: e.target.value })}
              className="mt-1 h-9 font-mono text-xs"
            />
          </div>
        )}
        <div>
          <label className="text-xs font-semibold text-foreground">
            Max Claims
          </label>
          <Input
            type="number"
            min="1"
            value={data.claimLimit}
            onChange={(e) => update({ claimLimit: e.target.value })}
            placeholder="Unlimited"
            className="mt-1 h-9 font-mono text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="text-xs font-semibold text-foreground">
            Valid From
          </label>
          <Input
            type="date"
            value={data.validFrom}
            onChange={(e) => update({ validFrom: e.target.value })}
            className="mt-1 h-9 text-xs"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground">
            Valid Till (Optional)
          </label>
          <Input
            type="date"
            value={data.validTill}
            onChange={(e) => update({ validTill: e.target.value })}
            className="mt-1 h-9 text-xs"
          />
        </div>
      </div>

      <BonusRouteSelector
        selectedRoutes={data.showAt}
        onChange={(showAt) => update({ showAt })}
      />
    </div>
  );
}
