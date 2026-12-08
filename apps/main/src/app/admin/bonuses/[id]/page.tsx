import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  getBonusByIdForAdmin,
  listBonusClaimsForAdmin,
} from "@repo/bonuses/server";
import { siteConfig } from "@repo/config";
import { listMarkets } from "@repo/markets/server";
import { AdminBonusDetailView } from "@/features/admin/bonuses/components/admin-bonus-detail-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Bonus Details - ${siteConfig.name} Admin`,
  description: "Bonus campaign configuration and claims audit ledger.",
};

interface AdminBonusDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminBonusDetailPage({
  params,
}: AdminBonusDetailPageProps) {
  const [{ id }, session] = await Promise.all([params, getCurrentAuth()]);
  if (session?.user.userType !== "admin") {
    redirect("/");
  }

  const [initialBonus, initialClaims, markets] = await Promise.all([
    getBonusByIdForAdmin(session.user, id),
    listBonusClaimsForAdmin(session.user, { bonusId: id, limit: 100 }),
    listMarkets(),
  ]);

  return (
    <AdminBonusDetailView
      bonusId={id}
      initialBonus={initialBonus}
      initialClaims={initialClaims}
      markets={markets}
    />
  );
}

