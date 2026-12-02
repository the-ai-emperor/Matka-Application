"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { LoginForm } from "@repo/auth/components/login-form";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import {
  loginAction,
  resendOtpAction,
  verifyOtpAction,
} from "../actions/auth.actions";
import { toAuthActionResult } from "../lib/action-result";

export function LoginSection({ whatsappHref }: { whatsappHref?: string }) {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const { executeAsync: execLogin } = useAction(loginAction);
  const { executeAsync: execVerifyOtp } = useAction(verifyOtpAction);
  const { executeAsync: execResendOtp } = useAction(resendOtpAction);

  return (
    <LoginForm
      LinkComponent={Link}
      whatsappHref={whatsappHref}
      onLogin={async (input) => toAuthActionResult(await execLogin(input))}
      onVerifyOtp={async (input) =>
        toAuthActionResult(await execVerifyOtp(input))
      }
      onResendOtp={async (input) =>
        toAuthActionResult(await execResendOtp(input))
      }
      onSuccess={(session) => {
        setSession(session);
        router.replace(session.user.userType === "admin" ? "/admin" : "/");
      }}
    />
  );
}
