import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getPaymentByIdForAdmin } from "@repo/transactions/server";
import { PaymentDetailView } from "@/features/admin/payments/components/payment-detail-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Payment Details - ${siteConfig.name} Admin`,
  description: "Inspect gateway details and verify payment status.",
};

interface AdminPaymentDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminPaymentDetailPage({
  params,
}: AdminPaymentDetailPageProps) {
  const [{ id }, session] = await Promise.all([params, getCurrentAuth()]);

  const initialData =
    session?.user.userType === "admin"
      ? await getPaymentByIdForAdmin(session.user, id).catch(() => null)
      : null;

  return (
    <PaymentDetailView
      paymentId={id}
      initialData={initialData}
    />
  );
}
