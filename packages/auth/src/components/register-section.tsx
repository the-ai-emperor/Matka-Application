"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  toAuthActionResult,
  type SafeActionOutcome,
} from "../lib/action-result";
import type { RegisterInput, ResendOtpInput, VerifyOtpInput } from "../schemas";
import { useAuthStore } from "../stores/auth-store";
import type { AuthSession, RegisterResult } from "../types";
import { RegisterForm } from "./register-form";

export interface RegisterSectionProps {
  whatsappHref?: string;
  homeHref?: string;
  loginHref?: string;
  onRegister: (
    input: RegisterInput,
  ) => Promise<SafeActionOutcome<RegisterResult> | undefined>;
  onVerifyOtp: (
    input: VerifyOtpInput,
  ) => Promise<SafeActionOutcome<AuthSession> | undefined>;
  onResendOtp: (
    input: ResendOtpInput,
  ) => Promise<SafeActionOutcome<{ readonly sent: true }> | undefined>;
}

export function RegisterSection({
  whatsappHref,
  homeHref = "/",
  loginHref = "/login",
  onRegister,
  onVerifyOtp,
  onResendOtp,
}: RegisterSectionProps) {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);

  return (
    <RegisterForm
      LinkComponent={Link}
      loginHref={loginHref}
      whatsappHref={whatsappHref}
      onRegister={async (input) => toAuthActionResult(await onRegister(input))}
      onVerifyOtp={async (input) =>
        toAuthActionResult(await onVerifyOtp(input))
      }
      onResendOtp={async (input) =>
        toAuthActionResult(await onResendOtp(input))
      }
      onSuccess={(session) => {
        setSession(session);
        router.replace(homeHref);
      }}
    />
  );
}
