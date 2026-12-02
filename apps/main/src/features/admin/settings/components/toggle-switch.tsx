"use client";

import * as React from "react";
import { cn } from "@repo/ui/lib/utils";

export interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  activeColor?: string;
  ariaLabel?: string;
  size?: "sm" | "md";
}

export function ToggleSwitch({
  checked,
  onChange,
  disabled = false,
  activeColor = "bg-primary",
  ariaLabel,
  size = "sm",
}: ToggleSwitchProps) {
  const isMd = size === "md";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        isMd ? "h-6 w-11" : "h-5 w-9",
        checked ? activeColor : "bg-muted",
      )}
    >
      <span
        className={cn(
          "pointer-events-none inline-block transform rounded-full bg-background shadow-xs ring-0 transition duration-200 ease-in-out",
          isMd ? "size-5" : "size-3.5",
          checked
            ? isMd
              ? "translate-x-5.5"
              : "translate-x-4"
            : "translate-x-0.5",
        )}
      />
    </button>
  );
}

