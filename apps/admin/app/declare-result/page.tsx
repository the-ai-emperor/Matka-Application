import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getResultsByDate, listMarketsForAdmin } from "@repo/markets/server";
import { getTodayIstDateString } from "@repo/transactions/utils";
import { DeclareResultPageContent } from "@/features/admin/declare-result/components/declare-result-page-content";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Declare Result - ${siteConfig.name} Admin`,
  description: "Preview outcomes and declare market open/close results.",
};

interface AdminDeclareResultPageProps {
  searchParams?: Promise<{ date?: string }>;
}

export default async function AdminDeclareResultPage({
  searchParams,
}: AdminDeclareResultPageProps) {
  const params = searchParams ? await searchParams : {};
  const todayIst = getTodayIstDateString();
  const initialDate =
    params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : todayIst;

  const session = await getCurrentAuth();
  if (session?.user.userType !== "admin") {
    return (
      <DeclareResultPageContent
        initialMarkets={[]}
        initialHolidays={[]}
        initialResults={[]}
        initialDate={initialDate}
      />
    );
  }

  const [marketsData, initialResults] = await Promise.all([
    listMarketsForAdmin(session.user),
    getResultsByDate(session.user, initialDate),
  ]);

  return (
    <DeclareResultPageContent
      initialMarkets={marketsData.markets}
      initialHolidays={marketsData.holidays}
      initialResults={initialResults}
      initialDate={initialDate}
    />
  );
}
