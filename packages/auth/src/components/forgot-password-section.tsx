"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  toAuthActionResult,
  type SafeActionOutcome,
} from "../lib/action-result";
import type {
  ForgotPasswordRequestInput,
  ForgotPasswordResetInput,
  ResendOtpInput,
} from "../schemas";
import { ForgotPasswordForm } from "./forgot-password-form";

export interface ForgotPasswordSectionProps {
  whatsappHref?: string;
  loginHref?: string;
  onRequestReset: (
    input: ForgotPasswordRequestInput,
  ) => Promise<SafeActionOutcome<{ readonly sent: true }> | undefined>;
  onResetPassword: (
    input: ForgotPasswordResetInput,
  ) => Promise<SafeActionOutcome<{ readonly reset: true }> | undefined>;
  onResendOtp: (
    input: ResendOtpInput,
  ) => Promise<SafeActionOutcome<{ readonly sent: true }> | undefined>;
}

export function ForgotPasswordSection({
  whatsappHref,
  loginHref = "/login",
  onRequestReset,
  onResetPassword,
  onResendOtp,
}: ForgotPasswordSectionProps) {
  const router = useRouter();

  return (
    <ForgotPasswordForm
      LinkComponent={Link}
      loginHref={loginHref}
      whatsappHref={whatsappHref}
      onRequestReset={async (input) =>
        toAuthActionResult(await onRequestReset(input))
      }
      onResetPassword={async (input) =>
        toAuthActionResult(await onResetPassword(input))
      }
      onResendOtp={async (input) =>
        toAuthActionResult(await onResendOtp(input))
      }
      onComplete={() => router.replace(loginHref)}
    />
  );
}
