import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { MobileLoginView } from "@/features/auth/components/mobile-auth-views";

export const metadata: Metadata = {
  title: `Sign In - ${siteConfig.name}`,
  description: `Sign in to your ${siteConfig.name} account.`,
};

export default function LoginPage() {
  return <MobileLoginView />;
}
