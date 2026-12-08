import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getGameRateByIdForAdmin, listMarkets } from "@repo/markets/server";
import { GameRateDetailView } from "@/features/admin/game-rates/components/game-rate-detail-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Game Rate Details - ${siteConfig.name} Admin`,
  description: "Inspect and update payout multiplier details.",
};

export default async function AdminGameRateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, session] = await Promise.all([params, getCurrentAuth()]);
  const isAdmin = session?.user.userType === "admin";

  const [initialRate, initialMarkets] = isAdmin
    ? await Promise.all([
        getGameRateByIdForAdmin(session.user, id),
        listMarkets(),
      ])
    : [null, []];

  return (
    <GameRateDetailView
      rateId={id}
      initialRate={initialRate}
      initialMarkets={initialMarkets}
    />
  );
}
