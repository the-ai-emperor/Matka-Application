import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ForgotPasswordSection } from "@/features/auth/components/forgot-password-section";

export const metadata: Metadata = {
  title: `Forgot PIN - ${siteConfig.name}`,
  description: `Reset your ${siteConfig.name} PIN using OTP verification.`,
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordSection />;
}
