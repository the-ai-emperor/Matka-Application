import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteConfig } from "@repo/config";
import {
  getTransactionStatsForAdmin,
  listTransactionsForAdmin,
} from "@repo/transactions/server";
import { getTodayIstDateString } from "@repo/transactions/utils";
import { TransactionsMainOverview } from "@/features/admin/transactions/components/transactions-main-overview";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Transactions - ${siteConfig.name} Admin`,
  description: "View and manage platform transactions.",
};

interface AdminTransactionsPageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function AdminTransactionsPage({
  searchParams,
}: AdminTransactionsPageProps) {
  const { id } = await searchParams;
  if (id) {
    redirect(`/admin/transactions/${id}`);
  }

  const session = await getCurrentAuth();
  const isAdmin = session?.user.userType === "admin";
  const today = getTodayIstDateString();

  const [initialList, initialStats] = isAdmin
    ? await Promise.all([
        listTransactionsForAdmin(session.user, {
          dateFrom: today,
          dateTo: today,
          page: 1,
          limit: 25,
        }),
        getTransactionStatsForAdmin(session.user, {
          dateFrom: today,
          dateTo: today,
        }),
      ])
    : [null, null];

  return (
    <TransactionsMainOverview
      initialList={initialList}
      initialStats={initialStats}
    />
  );
}
