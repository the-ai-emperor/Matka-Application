"use client";

import * as React from "react";
import { IconX } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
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
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const handleChange = (nextValue: string) => {
    const digitsOnly = cleanPhoneDigits(nextValue).slice(0, length);
    onChange(digitsOnly);
  };

  const handleClear = () => {
    onChange("");
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(0, 0);
    });
  };

  return (
    <div
      className={cn("flex w-full min-w-0 flex-col gap-1.5", className)}
      id={id}
    >
      {label ? (
        <div className="flex select-none items-center gap-1.5 text-xs font-medium tracking-wider text-muted-foreground uppercase">
          {icon}
          <span>{label}</span>
        </div>
      ) : null}

      <div className="flex w-full min-w-0 items-center gap-1">
        <InputOTP
          ref={inputRef}
          maxLength={length}
          value={value}
          onChange={handleChange}
          onBlur={onBlur}
          autoFocus={autoFocus}
          disabled={disabled}
          inputMode="numeric"
          pattern="^\d+$"
          autoComplete="tel-national"
          containerClassName="min-w-0 flex-1"
          aria-label={label}
          aria-invalid={Boolean(error)}
        >
          <InputOTPGroup className="w-full min-w-0">
            <div className="flex h-10 shrink-0 select-none items-center justify-center rounded-l-md border border-input bg-muted/50 px-2 font-mono text-[11px] font-semibold text-foreground/80 sm:px-2.5 sm:text-xs">
              {AUTH_CONFIG.countryCode}
            </div>
            {Array.from({ length }).map((_, index) => (
              <InputOTPSlot
                key={index}
                index={index}
                aria-invalid={Boolean(error)}
                className="h-10 w-auto min-w-0 flex-1 px-0 font-mono text-xs font-semibold sm:text-sm"
              />
            ))}
          </InputOTPGroup>
        </InputOTP>

        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          tabIndex={-1}
          onClick={handleClear}
          disabled={disabled || value.length === 0}
          className="h-10 w-8 shrink-0 px-0 text-muted-foreground hover:text-foreground"
          aria-label="Clear mobile number"
          title="Clear"
        >
          <IconX className="size-3.5" />
        </Button>
      </div>

      {error ? (
        <p className="text-xs font-medium text-destructive">{error}</p>
      ) : null}
    </div>
  );
}
