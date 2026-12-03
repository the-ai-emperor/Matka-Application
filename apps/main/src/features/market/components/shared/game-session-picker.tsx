"use client";

import { IconCheck, IconLock } from "@tabler/icons-react";
import type { BetSession, SessionAvailability } from "@repo/markets/utils";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";

export interface GameSessionPickerProps {
  session: BetSession;
  onChange: (session: BetSession) => void;
  availability: SessionAvailability;
}

export function GameSessionPicker({
  session,
  onChange,
  availability,
}: GameSessionPickerProps) {
  const { isOpenAvailable, isCloseAvailable } = availability;

  return (
    <div className="grid grid-cols-2 gap-2 rounded-xl border border-border/70 bg-card p-1 shadow-xs">
      <Button
        type="button"
        disabled={!isOpenAvailable}
        variant={session === "open" && isOpenAvailable ? "default" : "outline"}
        onClick={() => onChange("open")}
        className={cn(
          "h-10 cursor-pointer gap-1.5 border text-xs font-black tracking-wider uppercase disabled:opacity-40",
          session === "open" && isOpenAvailable
            ? "border-primary"
            : "border-border",
        )}
      >
        {!isOpenAvailable ? (
          <IconLock className="size-3.5 shrink-0" />
        ) : session === "open" ? (
          <IconCheck className="size-3.5 shrink-0 stroke-[3]" />
        ) : null}
        <span>Open</span>
      </Button>

      <Button
        type="button"
        disabled={!isCloseAvailable}
        variant={
          session === "close" && isCloseAvailable ? "default" : "outline"
        }
        onClick={() => onChange("close")}
        className={cn(
          "h-10 cursor-pointer gap-1.5 border text-xs font-black tracking-wider uppercase disabled:opacity-40",
          session === "close" && isCloseAvailable
            ? "border-primary"
            : "border-border",
        )}
      >
        {!isCloseAvailable ? (
          <IconLock className="size-3.5 shrink-0" />
        ) : session === "close" ? (
          <IconCheck className="size-3.5 shrink-0 stroke-[3]" />
        ) : null}
        <span>Close</span>
      </Button>
    </div>
  );
}
