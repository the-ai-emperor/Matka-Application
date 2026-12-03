import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import {
  getAdminBidsOverview,
  getBetByIdForAdmin,
  listBetsForAdmin,
  listMarkets,
} from "@repo/markets/server";
import { getTodayIstDateString } from "@repo/transactions/utils";
import { AdminBidDetailView } from "@/features/admin/bids/components/admin-bid-detail-view";
import { AdminBidsView } from "@/features/admin/bids/components/admin-bids-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Bids - ${siteConfig.name} Admin`,
  description: "Monitor and manage market bids, turnover, and payouts.",
};

interface AdminBidsPageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function AdminBidsPage({
  searchParams,
}: AdminBidsPageProps) {
  const [{ id }, session] = await Promise.all([
    searchParams,
    getCurrentAuth(),
  ]);
  const isAdmin = session?.user.userType === "admin";

  if (id) {
    const initialBet = isAdmin
      ? await getBetByIdForAdmin(session.user, id)
      : null;
    return (
      <AdminBidDetailView
        bidId={id}
        initialBet={initialBet}
      />
    );
  }

  const today = getTodayIstDateString();

  const [initialList, initialOverview, markets] = isAdmin
    ? await Promise.all([
        listBetsForAdmin(session.user, {
          dateFrom: today,
          dateTo: today,
          page: 1,
          limit: 25,
          sortBy: "created_at",
          sortOrder: "desc",
        }),
        getAdminBidsOverview(session.user, {
          dateFrom: today,
          dateTo: today,
        }),
        listMarkets(),
      ])
    : [null, null, []];

  return (
    <AdminBidsView
      initialList={initialList}
      initialOverview={initialOverview}
      markets={markets}
    />
  );
}
