import type { Metadata } from "next";
import { listActiveBonusesForUsers } from "@repo/bonuses/server";
import { siteConfig } from "@repo/config";
import { UserBonusesView } from "@/features/bonuses/components/user-bonuses-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Offers & Bonuses - ${siteConfig.name}`,
  description: "Active promotional bonus offers and rewards.",
};

export default async function BonusesPage() {
  const bonuses = await listActiveBonusesForUsers();
  return <UserBonusesView bonuses={bonuses} />;
}
