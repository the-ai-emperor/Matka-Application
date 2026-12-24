import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientSupportPage } from "@/features/app/components/main-page-loaders";

export const metadata: Metadata = {
  title: `Support & Help - ${siteConfig.name}`,
  description: "Contact support via WhatsApp, phone, Telegram, or email.",
};

export default function SupportPage() {
  return <ClientSupportPage />;
}
