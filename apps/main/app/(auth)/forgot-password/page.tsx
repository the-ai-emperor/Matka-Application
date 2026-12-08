import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getAuthWhatsAppSupportUrl } from "@repo/settings/server";
import { ForgotPasswordSection } from "@/features/auth/components/forgot-password-section";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Forgot PIN - ${siteConfig.name}`,
  description: `Reset your ${siteConfig.name} PIN using OTP verification.`,
};

export default async function ForgotPasswordPage() {
  const whatsappHref = await getAuthWhatsAppSupportUrl();
  return <ForgotPasswordSection whatsappHref={whatsappHref} />;
}
