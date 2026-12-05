import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getSupportSettings } from "@repo/settings/server";
import {
  SupportView,
  type SupportConfig,
} from "@/features/more/components/support-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Support & Help - ${siteConfig.name}`,
  description: "Contact support via WhatsApp, phone, Telegram, or email.",
};

function readCleanSetting(raw: unknown): string | undefined {
  if (raw === null || raw === undefined) return undefined;
  const trimmed = String(raw).trim();
  if (!trimmed) return undefined;
  const lower = trimmed.toLowerCase();
  if (lower === "null" || lower === "undefined") return undefined;
  return trimmed;
}

export default async function SupportPage() {
  const items = await getSupportSettings();
  const map = new Map<string, string>();

  for (const item of items) {
    const cleanVal = readCleanSetting(
      typeof item.rawValue === "string" ? item.rawValue : item.value,
    );
    if (!cleanVal) continue;
    map.set(item.slug, cleanVal);
  }

  const config: SupportConfig = {
    whatsappNumber: map.get("whatsapp_number"),
    whatsappLink: map.get("whatsapp_link"),
    whatsappCommunity: map.get("whatsapp_community"),
    telegramLink: map.get("telegram_link"),
    instagramLink: map.get("instagram_link"),
    youtubeLink: map.get("youtube_link"),
    supportPhone: map.get("support_phone"),
    supportEmail: map.get("support_email"),
    supportWorkingHours: map.get("support_working_hours"),
  };

  return <SupportView config={config} />;
}
