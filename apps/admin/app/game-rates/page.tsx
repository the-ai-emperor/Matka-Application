import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { listGameRatesForAdmin } from "@repo/markets/server";
import { GameRatesView } from "@/features/admin/game-rates/components/game-rates-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Game Rates - ${siteConfig.name} Admin`,
  description: "Configure payout multipliers for market games.",
};

export default async function AdminGameRatesPage() {
  const session = await getCurrentAuth();
  const initialData =
    session?.user.userType === "admin"
      ? await listGameRatesForAdmin(session.user)
      : null;

  return <GameRatesView initialData={initialData} />;
}
