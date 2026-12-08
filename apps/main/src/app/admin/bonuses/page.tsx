import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  getAdminBonusStats,
  listBonusesForAdmin,
} from "@repo/bonuses/server";
import { siteConfig } from "@repo/config";
import { listMarkets } from "@repo/markets/server";
import { AdminBonusesView } from "@/features/admin/bonuses/components/admin-bonuses-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Bonuses - ${siteConfig.name} Admin`,
  description: "Configure and track promotional bonuses and rewards.",
};

interface AdminBonusesPageProps {
  searchParams?: Promise<{ id?: string }>;
}

export default async function AdminBonusesPage({
  searchParams,
}: AdminBonusesPageProps) {
  const params = searchParams ? await searchParams : {};
  const session = await getCurrentAuth();
  if (session?.user.userType !== "admin") {
    redirect("/");
  }

  if (params.id) {
    redirect(`/admin/bonuses/${encodeURIComponent(params.id)}`);
  }

  const [initialBonuses, initialStats, markets] = await Promise.all([
    listBonusesForAdmin(session.user),
    getAdminBonusStats(session.user),
    listMarkets(),
  ]);

  return (
    <AdminBonusesView
      initialBonuses={initialBonuses}
      initialStats={initialStats}
      markets={markets}
    />
  );
}
