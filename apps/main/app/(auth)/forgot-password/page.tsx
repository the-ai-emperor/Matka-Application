import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientForgotPasswordPage } from "@/features/auth/components/client-auth-pages";

export const metadata: Metadata = {
  title: `Forgot PIN - ${siteConfig.name}`,
  description: `Reset your ${siteConfig.name} PIN using OTP verification.`,
};

export default function ForgotPasswordPage() {
  return <ClientForgotPasswordPage />;
}
