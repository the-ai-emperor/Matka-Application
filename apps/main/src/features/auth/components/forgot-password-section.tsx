"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { ForgotPasswordForm } from "@repo/auth/components/forgot-password-form";
import {
  forgotPasswordRequestAction,
  resendOtpAction,
  resetPasswordAction,
} from "../actions/auth.actions";
import { toAuthActionResult } from "../lib/action-result";

export function ForgotPasswordSection({
  whatsappHref,
}: {
  whatsappHref?: string;
}) {
  const router = useRouter();
  const { executeAsync: execRequest } = useAction(forgotPasswordRequestAction);
  const { executeAsync: execReset } = useAction(resetPasswordAction);
  const { executeAsync: execResendOtp } = useAction(resendOtpAction);

  return (
    <ForgotPasswordForm
      LinkComponent={Link}
      whatsappHref={whatsappHref}
      onRequestReset={async (input) =>
        toAuthActionResult(await execRequest(input))
      }
      onResetPassword={async (input) =>
        toAuthActionResult(await execReset(input))
      }
      onResendOtp={async (input) =>
        toAuthActionResult(await execResendOtp(input))
      }
      onComplete={() => router.replace("/login")}
    />
  );
}
