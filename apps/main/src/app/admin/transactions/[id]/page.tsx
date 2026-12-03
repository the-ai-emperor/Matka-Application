import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getTransactionByIdForAdmin } from "@repo/transactions/server";
import { TransactionDetailView } from "@/features/admin/transactions/components/transaction-detail-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Transaction Details - ${siteConfig.name} Admin`,
  description: "Inspect and manage transaction details.",
};

interface AdminTransactionDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminTransactionDetailPage({
  params,
}: AdminTransactionDetailPageProps) {
  const [{ id }, session] = await Promise.all([params, getCurrentAuth()]);

  const initialData =
    session?.user.userType === "admin"
      ? await getTransactionByIdForAdmin(session.user, id)
      : null;

  return (
    <TransactionDetailView
      transactionId={id}
      initialData={initialData}
    />
  );
}
