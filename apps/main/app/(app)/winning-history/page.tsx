import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientWinningHistoryPage } from "@/features/app/components/main-page-loaders";

export const metadata: Metadata = {
  title: `Winning History - ${siteConfig.name}`,
  description: "Your winning bids and payouts.",
};

export default function WinningHistoryPage() {
  return <ClientWinningHistoryPage />;
}
