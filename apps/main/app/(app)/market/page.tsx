import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientMarketPage } from "@/features/app/components/main-page-loaders";

export const metadata: Metadata = {
  title: `Market Play - ${siteConfig.name}`,
  description: "Choose a game and place your market selections.",
};

export default function MarketPage() {
  return (
    <React.Suspense>
      <ClientMarketPage />
    </React.Suspense>
  );
}
