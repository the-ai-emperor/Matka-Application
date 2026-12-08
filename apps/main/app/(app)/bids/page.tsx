import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { listUserBets } from "@repo/markets/server";
import { UserBidsView } from "@/features/bids/components/user-bids-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Bid History - ${siteConfig.name}`,
  description: "View your placed market bids and their current status.",
};

export default async function BidsPage() {
  const session = await getCurrentAuth();
  const initialData = session
    ? await listUserBets(session.user, {
        sortBy: "updated_at",
        sortOrder: "desc",
        page: 1,
        limit: 30,
      })
    : null;

  return <UserBidsView initialData={initialData} />;
}
