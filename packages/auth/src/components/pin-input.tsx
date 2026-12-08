"use client";

import * as React from "react";
import { IconEye, IconEyeOff } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@repo/ui/components/ui/input-otp";
import { cn } from "@repo/ui/lib/utils";
import { AUTH_CONFIG } from "../schemas";

export interface PinInputProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  label?: string;
  error?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  icon?: React.ReactNode;
  className?: string;
  id?: string;
  showToggle?: boolean;
  onComplete?: (value: string) => void;
}

export function PinInput({
  value = "",
  onChange,
  onBlur,
  label,
  error,
  disabled = false,
  autoFocus = false,
  icon,
  className,
  id,
  showToggle = true,
  onComplete,
}: PinInputProps) {
  const length = AUTH_CONFIG.pinLength;
  const [showPin, setShowPin] = React.useState(false);

  const handleChange = (nextValue: string) => {
    const digitsOnly = nextValue.replace(/\D/g, "").slice(0, length);
    onChange(digitsOnly);
  };

  return (
    <div
      className={cn("flex w-full min-w-0 flex-col gap-2", className)}
      id={id}
    >
      {label || showToggle ? (
        <div className="flex items-center justify-between">
          {label ? (
            <div className="flex select-none items-center gap-1.5 text-xs font-medium tracking-wider text-muted-foreground uppercase">
              {icon}
              <span>{label}</span>
            </div>
          ) : (
            <div />
          )}
          {showToggle ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              tabIndex={-1}
              onClick={() => setShowPin((prev) => !prev)}
              className="h-auto px-1.5 py-0.5 text-xs text-muted-foreground hover:text-foreground"
              aria-label={showPin ? "Hide PIN" : "Show PIN"}
            >
              {showPin ? (
                <IconEyeOff data-icon="inline-start" />
              ) : (
                <IconEye data-icon="inline-start" />
              )}
              <span>{showPin ? "Hide" : "Show"}</span>
            </Button>
          ) : null}
        </div>
      ) : null}

      <InputOTP
        maxLength={length}
        value={value}
        onChange={handleChange}
        onComplete={onComplete}
        onBlur={onBlur}
        autoFocus={autoFocus}
        disabled={disabled}
        inputMode="numeric"
        pattern="^\d+$"
        autoComplete="new-password"
        containerClassName="w-full min-w-0"
        aria-label={label || "6-digit PIN"}
        aria-invalid={Boolean(error)}
      >
        <InputOTPGroup className="w-full min-w-0">
          {Array.from({ length }).map((_, index) => (
            <InputOTPSlot
              key={index}
              index={index}
              masked={!showPin}
              aria-invalid={Boolean(error)}
              className="h-11 w-auto min-w-0 flex-1 font-mono text-base font-bold sm:text-lg"
            />
          ))}
        </InputOTPGroup>
      </InputOTP>

      {error ? (
        <p className="text-xs font-medium text-destructive">{error}</p>
      ) : null}
    </div>
  );
}
