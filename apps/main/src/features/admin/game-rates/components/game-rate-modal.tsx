"use client";

import * as React from "react";
import { IconLoader2 } from "@tabler/icons-react";
import type { CreateGameRateInput } from "@repo/markets/schemas";
import {
  gameTypeValues,
  type GameRate,
  type GameType,
  type Market,
} from "@repo/markets/types";
import { getGameName, STANDARD_GAMES } from "@repo/markets/utils";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { GameRateFormFields } from "./game-rate-form-fields";

interface GameRateModalProps {
  isOpen: boolean;
  onClose: () => void;
  rate: GameRate | null;
  existingRates: GameRate[];
  markets?: Market[];
  defaultMarketId?: string | null;
  defaultGameType?: GameType;
  onSave: (data: CreateGameRateInput) => Promise<void>;
  isPending?: boolean;
}

function toCapitalCase(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function GameRateModalForm({
  onClose,
  rate,
  existingRates,
  markets = [],
  defaultMarketId = null,
  defaultGameType,
  onSave,
  isPending = false,
}: Omit<GameRateModalProps, "isOpen">) {
  const initialType = rate
    ? rate.gameType
    : defaultGameType || gameTypeValues[0];
  const initialStandard = STANDARD_GAMES.find((g) => g.type === initialType);

  const [marketId, setMarketId] = React.useState<string | null>(
    rate ? rate.marketId || null : defaultMarketId || null,
  );
  const [gameType, setGameType] = React.useState<GameType>(initialType);
  const [baseValue, setBaseValue] = React.useState<number>(
    rate ? rate.baseValue : (initialStandard?.defaultBase ?? 1),
  );
  const [rateValue, setRateValue] = React.useState<number>(
    rate ? rate.rateValue : (initialStandard?.defaultRate ?? 10),
  );
  const [isFeatured, setIsFeatured] = React.useState(
    rate ? rate.isFeatured : false,
  );
  const [error, setError] = React.useState<string | null>(null);

  const marketOptions = React.useMemo(
    () => [
      { value: "default", label: "Market Default" },
      ...markets.map((m) => ({
        value: m.id,
        label: toCapitalCase(m.name),
      })),
    ],
    [markets],
  );

  const typeOptions = React.useMemo(
    () =>
      gameTypeValues.map((t) => ({
        value: t,
        label: getGameName(t),
      })),
    [],
  );

  const handleTypeChange = (val: string) => {
    const t = val as GameType;
    setGameType(t);
    const standardDef = STANDARD_GAMES.find((g) => g.type === t);
    if (standardDef) {
      setBaseValue(standardDef.defaultBase);
      setRateValue(standardDef.defaultRate);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalMarketId = (marketId ?? defaultMarketId) || null;
    if (!gameType) {
      setError("Game type is required");
      return;
    }
    if (baseValue <= 0) {
      setError("Base value must be at least 1");
      return;
    }
    if (rateValue <= 0) {
      setError("Rate value must be greater than 0");
      return;
    }

    const duplicate = existingRates.some(
      (r) =>
        r.gameType === gameType &&
        (r.marketId || null) === finalMarketId &&
        r.id !== rate?.id,
    );
    if (duplicate) {
      setError(
        `A rate for "${getGameName(gameType)}" already exists for ${finalMarketId ? "this market" : "market default"}.`,
      );
      return;
    }

    try {
      await onSave({
        marketId: finalMarketId,
        gameType,
        baseValue,
        rateValue,
        isFeatured,
        isActive: rate ? rate.isActive : true,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save game rate");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3.5 text-xs"
    >
      {error ? (
        <div className="rounded-md border border-destructive/20 bg-destructive/10 p-2 text-destructive">
          {error}
        </div>
      ) : null}

      <GameRateFormFields
        marketId={marketId}
        setMarketId={setMarketId}
        marketOptions={marketOptions}
        gameType={gameType}
        onTypeChange={handleTypeChange}
        typeOptions={typeOptions}
        baseValue={baseValue}
        setBaseValue={setBaseValue}
        rateValue={rateValue}
        setRateValue={setRateValue}
        isFeatured={isFeatured}
        setIsFeatured={setIsFeatured}
      />

      <DialogFooter className="border-t border-border/50 pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={isPending}
        >
          {isPending ? (
            <IconLoader2 className="mr-1.5 size-3.5 animate-spin" />
          ) : null}
          {rate ? "Save" : "Add"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function GameRateModal({
  isOpen,
  onClose,
  rate,
  existingRates,
  markets = [],
  defaultMarketId = null,
  defaultGameType,
  onSave,
  isPending = false,
}: GameRateModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {rate
              ? `Edit Rate: ${getGameName(rate.gameType)}`
              : "Add Game Rate"}
          </DialogTitle>
        </DialogHeader>

        {isOpen ? (
          <GameRateModalForm
            key={rate?.id ?? "new"}
            onClose={onClose}
            rate={rate}
            existingRates={existingRates}
            markets={markets}
            defaultMarketId={defaultMarketId}
            defaultGameType={defaultGameType}
            onSave={onSave}
            isPending={isPending}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
