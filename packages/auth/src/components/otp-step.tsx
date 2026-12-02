"use client";

import * as React from "react";
import { IconArrowLeft, IconLoader2 } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { AUTH_CONFIG, formatDisplayPhone } from "../schemas";
import { OtpInput } from "./otp-input";

export interface OtpStepProps {
  phone: string;
  submitLabel: string;
  backLabel: string;
  isLoading: boolean;
  onVerify: (otp: string) => Promise<void> | void;
  onResend: () => Promise<void> | void;
  onBack: () => void;
}

export function OtpStep({
  phone,
  submitLabel,
  backLabel,
  isLoading,
  onVerify,
  onResend,
  onBack,
}: OtpStepProps) {
  const [otpValue, setOtpValue] = React.useState("");

  const submitCode = (code: string) => {
    if (isLoading || code.length < AUTH_CONFIG.otpLength) return;
    void onVerify(code);
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-xs text-muted-foreground">
        Enter the 6-digit verification code sent to{" "}
        <strong className="font-mono text-foreground">
          {formatDisplayPhone(phone)}
        </strong>
      </p>

      <OtpInput
        value={otpValue}
        onChange={setOtpValue}
        onComplete={submitCode}
        onResend={onResend}
        disabled={isLoading}
      />

      <Button
        type="button"
        onClick={() => submitCode(otpValue)}
        disabled={isLoading || otpValue.length < AUTH_CONFIG.otpLength}
        className="h-10 w-full font-medium"
      >
        {isLoading ? (
          <IconLoader2
            data-icon="inline-start"
            className="animate-spin"
          />
        ) : null}
        <span>{submitLabel}</span>
      </Button>

      <div className="flex justify-center pt-1">
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={onBack}
          disabled={isLoading}
          className="text-muted-foreground hover:text-foreground"
        >
          <IconArrowLeft data-icon="inline-start" />
          <span>{backLabel}</span>
        </Button>
      </div>
    </div>
  );
}
