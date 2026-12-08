import type { Metadata } from "next";
import { ForgotPasswordSection } from "@repo/auth/components/forgot-password-section";
import { siteConfig } from "@repo/config";
import { getAuthWhatsAppSupportUrl } from "@repo/settings/server";
import {
  forgotPasswordRequestAction,
  resendOtpAction,
  resetPasswordAction,
} from "@/features/auth/actions/auth.actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Forgot PIN - ${siteConfig.name}`,
  description: `Reset your ${siteConfig.name} PIN using OTP verification.`,
};

export default async function ForgotPasswordPage() {
  const whatsappHref = await getAuthWhatsAppSupportUrl();
  return (
    <ForgotPasswordSection
      whatsappHref={whatsappHref}
      onRequestReset={forgotPasswordRequestAction}
      onResetPassword={resetPasswordAction}
      onResendOtp={resendOtpAction}
    />
  );
}

