import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientBidsPage } from "@/features/app/components/main-page-loaders";

export const metadata: Metadata = {
  title: `Bid History - ${siteConfig.name}`,
  description: "View your placed market bids and their current status.",
};

export default function BidsPage() {
  return <ClientBidsPage />;
}
