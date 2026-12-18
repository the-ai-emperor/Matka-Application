import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteConfig } from "@repo/config";
import { getUserDepositTransactionById } from "@repo/transactions/server";
import { PaymentPageView } from "@/features/payments/components/payment-page-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Payments - ${siteConfig.name}`,
  description: "Complete your instant UPI deposit payment.",
};

interface PaymentsPageProps {
  searchParams: Promise<{ id?: string; amount?: string }>;
}

export default async function PaymentsPage({
  searchParams,
}: PaymentsPageProps) {
  const [params, session] = await Promise.all([searchParams, getCurrentAuth()]);

  if (!session) {
    redirect("/login");
  }

  const transactionId = params.id?.trim() || null;
  const parsedAmount = Number(params.amount);
  const amountParam =
    Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : null;

  const initialTransaction = transactionId
    ? await getUserDepositTransactionById(session.user, transactionId).catch(
        () => null,
      )
    : null;

  return (
    <PaymentPageView
      transactionId={transactionId}
      initialTransaction={initialTransaction}
      amountParam={amountParam}
    />
  );
}
