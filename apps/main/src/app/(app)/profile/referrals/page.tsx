import { AppPageShell } from "@/features/app/components/app-page-shell";

export default function ProfileReferralsPage() {
  return (
    <AppPageShell
      title="Referrals"
      description="Your referral network and earnings."
      links={[{ label: "Back to Profile", href: "/profile" }]}
    />
  );
}

