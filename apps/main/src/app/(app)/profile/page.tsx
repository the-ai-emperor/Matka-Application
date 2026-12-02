import { AppPageShell } from "@/features/app/components/app-page-shell";
import { HomeAuthStatus } from "@/features/auth/components/home-auth-status";

export default function ProfilePage() {
  return (
    <div className="flex flex-col gap-3">
      <HomeAuthStatus />
      <AppPageShell
        title="Account Links"
        links={[
          { label: "Refer & Earn", href: "/profile/referrals" },
          { label: "Transactions", href: "/transactions" },
        ]}
      />
    </div>
  );
}

