"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  toAuthActionResult,
  type SafeActionOutcome,
} from "../lib/action-result";
import type { LoginInput, ResendOtpInput, VerifyOtpInput } from "../schemas";
import { useAuthStore } from "../stores/auth-store";
import type { AuthSession, LoginResult } from "../types";
import { LoginForm } from "./login-form";

export interface LoginSectionProps {
  whatsappHref?: string;
  homeHref?: string;
  registerHref?: string;
  forgotPasswordHref?: string;
  onLogin: (
    input: LoginInput,
  ) => Promise<SafeActionOutcome<LoginResult> | undefined>;
  onVerifyOtp: (
    input: VerifyOtpInput,
  ) => Promise<SafeActionOutcome<AuthSession> | undefined>;
  onResendOtp: (
    input: ResendOtpInput,
  ) => Promise<SafeActionOutcome<{ readonly sent: true }> | undefined>;
}

export function LoginSection({
  whatsappHref,
  homeHref = "/",
  registerHref = "/register",
  forgotPasswordHref = "/forgot-password",
  onLogin,
  onVerifyOtp,
  onResendOtp,
}: LoginSectionProps) {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);

  return (
    <LoginForm
      LinkComponent={Link}
      registerHref={registerHref}
      forgotPasswordHref={forgotPasswordHref}
      whatsappHref={whatsappHref}
      onLogin={async (input) => toAuthActionResult(await onLogin(input))}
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
