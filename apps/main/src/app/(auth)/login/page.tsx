import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getAuthWhatsAppSupportUrl } from "@repo/settings/server";
import { LoginSection } from "@/features/auth/components/login-section";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Sign In - ${siteConfig.name}`,
  description: `Sign in to your ${siteConfig.name} account.`,
};

export default async function LoginPage() {
  const whatsappHref = await getAuthWhatsAppSupportUrl();
  return <LoginSection whatsappHref={whatsappHref} />;
}
