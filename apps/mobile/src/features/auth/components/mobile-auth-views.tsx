"use client";

import * as React from "react";
import { ForgotPasswordSection } from "@repo/auth/components/forgot-password-section";
import { LoginSection } from "@repo/auth/components/login-section";
import { RegisterSection } from "@repo/auth/components/register-section";
import type { SupportConfig } from "@repo/common/components/support-view";
import {
  fetchMobilePublicSettingsApi,
  mobileForgotPasswordRequestApi,
  mobileLoginApi,
  mobileRegisterApi,
  mobileResendOtpApi,
  mobileResetPasswordApi,
  mobileVerifyOtpApi,
} from "@/lib/mobile-api";

function resolveWhatsappHref(support?: SupportConfig): string {
  if (!support) return "";
  const link = (support.whatsappLink || "").trim();
  if (link) {
    return /^https?:\/\//i.test(link) ? link : `https://${link}`;
  }
  const digits = (support.whatsappNumber || "").replace(/\D/g, "");
  if (!digits) return "";
  return digits.length === 10
    ? `https://wa.me/91${digits}`
    : `https://wa.me/${digits}`;
}

function useWhatsappSupportHref(): string {
  const [href, setHref] = React.useState("");

  React.useEffect(() => {
    const controller = new AbortController();
    void fetchMobilePublicSettingsApi(controller.signal)
      .then((res) => setHref(resolveWhatsappHref(res.support)))
      .catch(() => {
        // Ignore settings failure on auth screen
      });
    return () => controller.abort();
  }, []);

  return href;
}

export function MobileLoginView() {
  const whatsappHref = useWhatsappSupportHref();

  return (
    <LoginSection
      whatsappHref={whatsappHref}
      onLogin={mobileLoginApi}
      onVerifyOtp={mobileVerifyOtpApi}
      onResendOtp={mobileResendOtpApi}
    />
  );
}

export function MobileRegisterView() {
  const whatsappHref = useWhatsappSupportHref();

  return (
    <RegisterSection
      whatsappHref={whatsappHref}
      onRegister={mobileRegisterApi}
      onVerifyOtp={mobileVerifyOtpApi}
      onResendOtp={mobileResendOtpApi}
    />
  );
}

export function MobileForgotPasswordView() {
  const whatsappHref = useWhatsappSupportHref();

  return (
    <ForgotPasswordSection
      whatsappHref={whatsappHref}
      onRequestReset={mobileForgotPasswordRequestApi}
      onResetPassword={mobileResetPasswordApi}
      onResendOtp={mobileResendOtpApi}
    />
  );
}

