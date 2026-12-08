import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { listMarketsForAdmin } from "@repo/markets/server";
import { MarketsView } from "@/features/admin/markets/components/markets-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Markets - ${siteConfig.name} Admin`,
  description: "Configure market schedules, holidays, and active status.",
};

export default async function AdminMarketsPage() {
  const session = await getCurrentAuth();
  const initialData =
    session?.user.userType === "admin"
      ? await listMarketsForAdmin(session.user)
      : null;

  return <MarketsView initialData={initialData} />;
}
