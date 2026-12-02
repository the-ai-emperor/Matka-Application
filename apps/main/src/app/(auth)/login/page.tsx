import { LoginSection } from "@/features/auth/components/login-section";
import { siteConfig } from "@repo/config";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `Sign In - ${siteConfig.name}`,
  description: `Sign in to your ${siteConfig.name} account.`,
};

export default function LoginPage() {
  return <LoginSection />;
}
