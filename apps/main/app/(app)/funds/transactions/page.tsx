import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientFundsTransactionsPage } from "@/features/app/components/main-page-loaders";

export const metadata: Metadata = {
  title: `Transaction History - ${siteConfig.name}`,
  description:
    "Filter and inspect your deposit, withdrawal, and betting transactions.",
};

export default function FundsTransactionsPage() {
  return <ClientFundsTransactionsPage />;
}
