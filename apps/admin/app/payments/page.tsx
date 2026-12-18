import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteConfig } from "@repo/config";
import {
  getPaymentStatsForAdmin,
  listPaymentsForAdmin,
} from "@repo/transactions/server";
import { getTodayIstDateString } from "@repo/transactions/utils";
import { PaymentsMainOverview } from "@/features/admin/payments/components/payments-main-overview";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Payments - ${siteConfig.name} Admin`,
  description: "Inspect and verify automatic MXPay deposit payments.",
};

interface AdminPaymentsPageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function AdminPaymentsPage({
  searchParams,
}: AdminPaymentsPageProps) {
  const { id } = await searchParams;
  if (id) {
    redirect(`/payments/${id}`);
  }

  const session = await getCurrentAuth();
  const isAdmin = session?.user.userType === "admin";
  const today = getTodayIstDateString();

  const [initialList, initialStats] = isAdmin
    ? await Promise.all([
        listPaymentsForAdmin(session.user, {
          dateFrom: today,
          dateTo: today,
          page: 1,
          limit: 25,
        }),
        getPaymentStatsForAdmin(session.user, {
          dateFrom: today,
          dateTo: today,
        }),
      ])
    : [null, null];

  return (
    <PaymentsMainOverview
      initialList={initialList}
      initialStats={initialStats}
    />
  );
}
