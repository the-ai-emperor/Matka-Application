import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getBetByIdForAdmin } from "@repo/markets/server";
import { AdminBidDetailView } from "@/features/admin/bids/components/admin-bid-detail-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Bet Details - ${siteConfig.name} Admin`,
  description: "Inspect and manage an individual market bet.",
};

interface AdminBidDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminBidDetailPage({
  params,
}: AdminBidDetailPageProps) {
  const [{ id }, session] = await Promise.all([params, getCurrentAuth()]);
  const initialBet =
    session?.user.userType === "admin"
      ? await getBetByIdForAdmin(session.user, id)
      : null;

  return (
    <AdminBidDetailView
      bidId={id}
      initialBet={initialBet}
    />
  );
}

