import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { listUserBets } from "@repo/markets/server";
import { WinningHistoryView } from "@/features/bids/components/winning-history-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Winning History - ${siteConfig.name}`,
  description: "Your winning bids and payouts.",
};

export default async function WinningHistoryPage() {
  const session = await getCurrentAuth();
  const initialData = session
    ? await listUserBets(session.user, {
        winStatus: "win",
        sortBy: "updated_at",
        sortOrder: "desc",
        page: 1,
        limit: 30,
      })
    : null;

  return <WinningHistoryView initialData={initialData} />;
}
