import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import {
  getReferralByIdForAdmin,
  listReferralsForAdmin,
} from "@repo/referrals/server";
import { AdminReferralDetailView } from "@/features/admin/referrals/components/admin-referral-detail-view";
import { AdminReferralsView } from "@/features/admin/referrals/components/admin-referrals-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Referrals - ${siteConfig.name} Admin`,
  description: "Referral activity, tracking, and rewards.",
};

export default async function AdminReferralsPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const [{ id }, session] = await Promise.all([
    searchParams,
    getCurrentAuth(),
  ]);
  const isAdmin = session?.user.userType === "admin";

  if (id) {
    const initialReferral = isAdmin
      ? await getReferralByIdForAdmin(session.user, id)
      : null;
    return (
      <AdminReferralDetailView
        referralId={id}
        initialReferral={initialReferral}
      />
    );
  }

  const initialData = isAdmin
    ? await listReferralsForAdmin(session.user, {
        status: "all",
        sortBy: "created_at",
        sortDirection: "desc",
        page: 1,
        limit: 25,
      })
    : null;

  return <AdminReferralsView initialData={initialData} />;
}
