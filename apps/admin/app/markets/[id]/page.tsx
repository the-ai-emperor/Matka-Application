import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteConfig } from "@repo/config";
import { getMarketDashboardSummaryForAdmin } from "@repo/markets/server";
import { MarketDetailView } from "@/features/admin/markets/components/market-detail-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Market Details - ${siteConfig.name} Admin`,
  description: "Inspect market schedules, P&L stats, and custom game rates.",
};

interface AdminMarketDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminMarketDetailPage({
  params,
}: AdminMarketDetailPageProps) {
  const [{ id }, session] = await Promise.all([params, getCurrentAuth()]);
  if (session?.user.userType !== "admin") {
    redirect("/");
  }

  const initialSummary = await getMarketDashboardSummaryForAdmin(session.user, {
    marketId: id,
  });

  return (
    <MarketDetailView
      marketId={id}
      initialSummary={initialSummary}
    />
  );
}
