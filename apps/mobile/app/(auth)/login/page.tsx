import type { Metadata } from "next";
import { LoginSection } from "@repo/auth/components/login-section";
import { siteConfig } from "@repo/config";
import { getAuthWhatsAppSupportUrl } from "@repo/settings/server";
import {
  loginAction,
  resendOtpAction,
  verifyOtpAction,
} from "@/features/auth/actions/auth.actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Sign In - ${siteConfig.name}`,
  description: `Sign in to your ${siteConfig.name} account.`,
};

export default async function LoginPage() {
  const whatsappHref = await getAuthWhatsAppSupportUrl();
  return (
    <LoginSection
      whatsappHref={whatsappHref}
      onLogin={loginAction}
      onVerifyOtp={verifyOtpAction}
      onResendOtp={resendOtpAction}
    />
  );
}

