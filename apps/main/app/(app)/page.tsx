import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientHomePage } from "@/features/app/components/main-page-loaders";

export const metadata: Metadata = {
  title: `${siteConfig.name} - Home`,
  description: "Live markets, timings, and play options.",
};

export default function HomePage() {
  return <ClientHomePage />;
}
