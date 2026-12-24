import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientLoginPage } from "@/features/auth/components/client-auth-pages";

export const metadata: Metadata = {
  title: `Sign In - ${siteConfig.name}`,
  description: `Sign in to your ${siteConfig.name} account.`,
};

export default function LoginPage() {
  return <ClientLoginPage />;
}
