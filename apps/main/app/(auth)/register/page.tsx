import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getAuthWhatsAppSupportUrl } from "@repo/settings/server";
import { RegisterSection } from "@/features/auth/components/register-section";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Register - ${siteConfig.name}`,
  description: `Create an account on ${siteConfig.name}.`,
};

export default async function RegisterPage() {
  const whatsappHref = await getAuthWhatsAppSupportUrl();
  return <RegisterSection whatsappHref={whatsappHref} />;
}
