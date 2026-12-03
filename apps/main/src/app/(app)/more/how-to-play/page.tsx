import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { HowToPlayView } from "@/features/more/components/how-to-play-view";

export const metadata: Metadata = {
  title: `How to Play - ${siteConfig.name}`,
  description: "Step-by-step guide to playing and placing bids.",
};

export default function MoreHowToPlayPage() {
  return <HowToPlayView />;
}
