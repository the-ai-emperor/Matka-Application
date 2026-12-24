"use client";

import * as React from "react";
import { ForgotPasswordSection } from "@repo/auth/components/forgot-password-section";
import { LoginSection } from "@repo/auth/components/login-section";
import { RegisterSection } from "@repo/auth/components/register-section";
import { buildWhatsAppHref } from "@repo/transactions/utils";
import {
  forgotPasswordRequestAction,
  loginAction,
  registerAction,
  resendOtpAction,
  resetPasswordAction,
  verifyOtpAction,
} from "@/features/auth/actions/auth.actions";
import { apiRequest } from "@/lib/api-client";

let cachedWhatsAppHref: string | null = null;

function useWhatsAppSupportHref(): string {
  const [href, setHref] = React.useState(cachedWhatsAppHref ?? "");

  React.useEffect(() => {
    if (cachedWhatsAppHref !== null) return;
    let active = true;
    void apiRequest<{
      whatsappNumber?: string;
      whatsappLink?: string;
      supportPhone?: string;
    }>("/api/v1/app/support")
      .then((s) => {
        if (!active) return;
        const resolved = buildWhatsAppHref(
          s.whatsappLink,
          s.whatsappNumber || s.supportPhone,
        );
        cachedWhatsAppHref = resolved;
        setHref(resolved);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return href;
}

export function ClientLoginPage() {
  const whatsappHref = useWhatsAppSupportHref();
  return (
    <LoginSection
      whatsappHref={whatsappHref}
      onLogin={loginAction}
      onVerifyOtp={verifyOtpAction}
      onResendOtp={resendOtpAction}
    />
  );
}

export function ClientRegisterPage() {
  const whatsappHref = useWhatsAppSupportHref();
  return (
    <RegisterSection
      whatsappHref={whatsappHref}
      onRegister={registerAction}
      onVerifyOtp={verifyOtpAction}
      onResendOtp={resendOtpAction}
    />
  );
}

export function ClientForgotPasswordPage() {
  const whatsappHref = useWhatsAppSupportHref();
  return (
    <ForgotPasswordSection
      whatsappHref={whatsappHref}
      onRequestReset={forgotPasswordRequestAction}
      onResetPassword={resetPasswordAction}
      onResendOtp={resendOtpAction}
    />
  );
}

