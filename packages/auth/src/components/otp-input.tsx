"use client";

import * as React from "react";
import { IconRefresh } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@repo/ui/components/ui/input-otp";
import { cn } from "@repo/ui/lib/utils";
import { AUTH_CONFIG } from "../schemas";

export interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  onResend?: () => Promise<unknown> | void;
  disabled?: boolean;
  error?: string;
}

export function OtpInput({
  value,
  onChange,
  onComplete,
  onResend,
  disabled = false,
  error,
}: OtpInputProps) {
  const length = AUTH_CONFIG.otpLength;
  const cooldownSec = AUTH_CONFIG.otpResendSeconds;
  const [cooldown, setCooldown] = React.useState<number>(cooldownSec);
  const [isResending, setIsResending] = React.useState(false);

  React.useEffect(() => {
    if (cooldown <= 0) return;
    const interval = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearInterval(interval);
  }, [cooldown]);

  const handleChange = (nextValue: string) => {
    const digitsOnly = nextValue.replace(/\D/g, "").slice(0, length);
    onChange(digitsOnly);
  };

  const handleResend = async () => {
    if (!onResend || cooldown > 0 || isResending || disabled) return;
    setIsResending(true);
    try {
      await onResend();
      setCooldown(cooldownSec);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <InputOTP
        maxLength={length}
        value={value}
        onChange={handleChange}
        onComplete={onComplete}
        disabled={disabled}
        inputMode="numeric"
        pattern="^\d+$"
        autoComplete="one-time-code"
        containerClassName="w-full min-w-0"
        aria-label="6-digit OTP"
        aria-invalid={Boolean(error)}
      >
        <InputOTPGroup className="w-full min-w-0">
          {Array.from({ length }).map((_, index) => (
            <InputOTPSlot
              key={index}
              index={index}
              aria-invalid={Boolean(error)}
              className="h-12 w-auto min-w-0 flex-1 font-mono text-base font-bold sm:text-lg"
            />
          ))}
        </InputOTPGroup>
      </InputOTP>

      {error ? (
        <p className="text-center text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}

      {onResend ? (
        <div className="flex items-center justify-center pt-1 text-xs">
          {cooldown > 0 ? (
            <span className="text-muted-foreground">
              Resend OTP in{" "}
              <strong className="font-mono text-foreground">{cooldown}s</strong>
            </span>
          ) : (
            <Button
              type="button"
              variant="link"
              size="xs"
              onClick={handleResend}
              disabled={isResending || disabled}
              className="h-auto p-0 text-xs font-medium"
            >
              <IconRefresh
                data-icon="inline-start"
                className={cn(isResending && "animate-spin")}
              />
              <span>{isResending ? "Sending..." : "Resend OTP"}</span>
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
