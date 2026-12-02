"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { RegisterForm } from "@repo/auth/components/register-form";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import {
  registerAction,
  resendOtpAction,
  verifyOtpAction,
} from "../actions/auth.actions";
import { toAuthActionResult } from "../lib/action-result";

export function RegisterSection({ whatsappHref }: { whatsappHref?: string }) {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const { executeAsync: execRegister } = useAction(registerAction);
  const { executeAsync: execVerifyOtp } = useAction(verifyOtpAction);
  const { executeAsync: execResendOtp } = useAction(resendOtpAction);

  return (
    <RegisterForm
      LinkComponent={Link}
      whatsappHref={whatsappHref}
      onRegister={async (input) =>
        toAuthActionResult(await execRegister(input))
      }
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
