import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { MobileForgotPasswordView } from "@/features/auth/components/mobile-auth-views";

export const metadata: Metadata = {
  title: `Forgot PIN - ${siteConfig.name}`,
  description: `Reset your ${siteConfig.name} PIN using OTP verification.`,
};

export default function ForgotPasswordPage() {
  return <MobileForgotPasswordView />;
}
