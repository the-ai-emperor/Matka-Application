"use client";

import * as React from "react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@repo/ui/components/ui/input-otp";
import { cn } from "@repo/ui/lib/utils";
import { AUTH_CONFIG, cleanPhoneDigits } from "../schemas";

export interface PhoneInputProps {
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
}

export function PhoneInput({
  value = "",
  onChange,
  onBlur,
  label = "Mobile Number",
  error,
  disabled = false,
  autoFocus = false,
  icon,
  className,
  id,
}: PhoneInputProps) {
  const length = 10;

  const handleChange = (nextValue: string) => {
    const digitsOnly = cleanPhoneDigits(nextValue).slice(0, length);
    onChange(digitsOnly);
  };

  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)} id={id}>
      {label ? (
        <div className="flex select-none items-center gap-1.5 text-xs font-medium tracking-wider text-muted-foreground uppercase">
          {icon}
          <span>{label}</span>
        </div>
      ) : null}

      <InputOTP
        maxLength={length}
        value={value}
        onChange={handleChange}
        onBlur={onBlur}
        autoFocus={autoFocus}
        disabled={disabled}
        inputMode="numeric"
        pattern="^\d+$"
        autoComplete="tel-national"
        containerClassName="w-full"
        aria-label={label}
        aria-invalid={Boolean(error)}
      >
        <InputOTPGroup className="w-full">
          <div className="flex h-10 shrink-0 select-none items-center justify-center rounded-l-md border border-input bg-muted/50 px-2.5 font-mono text-xs font-semibold text-foreground/80">
            {AUTH_CONFIG.countryCode}
          </div>
          {Array.from({ length }).map((_, index) => (
            <InputOTPSlot
              key={index}
              index={index}
              aria-invalid={Boolean(error)}
              className="h-10 min-w-0 flex-1 font-mono text-sm font-semibold"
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

