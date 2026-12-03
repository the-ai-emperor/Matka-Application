import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteConfig } from "@repo/config";
import {
  getResultsListDateSummary,
  listMarketsForAdmin,
} from "@repo/markets/server";
import { getTodayIstDateString } from "@repo/transactions/utils";
import { ResultsListView } from "@/features/admin/results/components/results-list-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Results - ${siteConfig.name} Admin`,
  description: "Published market results, P&L breakdown, and bet settlement.",
};

interface AdminResultsPageProps {
  searchParams?: Promise<{ id?: string; date?: string }>;
}

export default async function AdminResultsPage({
  searchParams,
}: AdminResultsPageProps) {
  const params = searchParams ? await searchParams : {};
  const session = await getCurrentAuth();
  if (session?.user.userType !== "admin") {
    redirect("/");
  }

  const todayIst = getTodayIstDateString();
  const initialDate =
    params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : todayIst;

  if (params.id) {
    redirect(`/admin/results/${encodeURIComponent(params.id)}`);
  }

  const [marketsData, initialSummary] = await Promise.all([
    listMarketsForAdmin(session.user),
    getResultsListDateSummary(session.user, initialDate),
  ]);

  return (
    <ResultsListView
      initialMarkets={marketsData.markets}
      initialSummary={initialSummary}
      initialDate={initialDate}
    />
  );
}
