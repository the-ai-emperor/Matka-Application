import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteConfig } from "@repo/config";
import { getResultDetailsForAdmin } from "@repo/markets/server";
import { ResultDetailsView } from "@/features/admin/results/components/result-details-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Result Details - ${siteConfig.name} Admin`,
  description: "Detailed market result P&L and settled bets breakdown.",
};

interface AdminResultDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminResultDetailPage({
  params,
}: AdminResultDetailPageProps) {
  const { id } = await params;
  const session = await getCurrentAuth();
  if (session?.user.userType !== "admin") {
    redirect("/");
  }

  const initialDetails = await getResultDetailsForAdmin(session.user, {
    resultId: id,
    filter: "win",
    page: 1,
    limit: 25,
  });

  return <ResultDetailsView initialDetails={initialDetails} />;
}

