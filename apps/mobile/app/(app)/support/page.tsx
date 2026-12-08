import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { MobileSupportView } from "@/features/more/components/mobile-support-view";

export const metadata: Metadata = {
  title: `Support & Help - ${siteConfig.name}`,
  description: `Official customer helpline and social channels for ${siteConfig.name}.`,
};

export default function MobileSupportPage() {
  return <MobileSupportView />;
}

