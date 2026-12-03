import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getPublicSettings } from "@repo/settings/server";
import {
  SupportView,
  type SupportConfig,
} from "@/features/more/components/support-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Support & Help - ${siteConfig.name}`,
  description: "Contact support via WhatsApp, phone, Telegram, or email.",
};

function readStringSetting(
  map: Map<string, string>,
  slug: string,
): string | undefined {
  const val = map.get(slug)?.trim();
  return val ? val : undefined;
}

export default async function MoreSupportPage() {
  const items = await getPublicSettings();
  const map = new Map<string, string>();
  for (const item of items) {
    if (typeof item.rawValue === "string") {
      map.set(item.slug, item.rawValue);
    } else if (item.value !== null && item.value !== undefined) {
      map.set(item.slug, String(item.value));
    }
  }

  const config: SupportConfig = {
    whatsappNumber: readStringSetting(map, "whatsapp_number"),
    whatsappLink: readStringSetting(map, "whatsapp_link"),
    whatsappCommunity: readStringSetting(map, "whatsapp_community"),
    telegramLink: readStringSetting(map, "telegram_link"),
    instagramLink: readStringSetting(map, "instagram_link"),
    youtubeLink: readStringSetting(map, "youtube_link"),
    supportPhone: readStringSetting(map, "support_phone"),
    supportEmail: readStringSetting(map, "support_email"),
    supportWorkingHours: readStringSetting(map, "support_working_hours"),
  };

  return <SupportView config={config} />;
}
