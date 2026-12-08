import type { Metadata } from "next";
import { RegisterSection } from "@repo/auth/components/register-section";
import { siteConfig } from "@repo/config";
import { getAuthWhatsAppSupportUrl } from "@repo/settings/server";
import {
  registerAction,
  resendOtpAction,
  verifyOtpAction,
} from "@/features/auth/actions/auth.actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Register - ${siteConfig.name}`,
  description: `Create an account on ${siteConfig.name}.`,
};

export default async function RegisterPage() {
  const whatsappHref = await getAuthWhatsAppSupportUrl();
  return (
    <RegisterSection
      whatsappHref={whatsappHref}
      onRegister={registerAction}
      onVerifyOtp={verifyOtpAction}
      onResendOtp={resendOtpAction}
    />
  );
}

