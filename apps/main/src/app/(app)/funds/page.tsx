import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteConfig } from "@repo/config";
import { getUserFundsInitialData } from "@repo/transactions/server";
import { FundsView } from "@/features/funds/components/funds-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Funds - ${siteConfig.name}`,
  description: "Deposit, withdraw, and inspect wallet transactions.",
};

export default async function FundsPage() {
  const session = await getCurrentAuth();
  if (!session) {
    redirect("/login");
  }

  const initialData = await getUserFundsInitialData(session.user);

  return <FundsView initialData={initialData} />;
}
