import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { MobileMarketsFeed } from "@/features/markets/components/mobile-markets-feed";

export const metadata: Metadata = {
  title: `${siteConfig.name} - Live Results`,
  description: `Explore live market results and charts on ${siteConfig.name}.`,
};

export default function MobileHomePage() {
  return <MobileMarketsFeed />;
}
