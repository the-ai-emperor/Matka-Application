import { HomeAuthStatus } from "@repo/auth/components/home-auth-status";
import { logoutAction } from "@/features/auth/actions/auth.actions";

export const dynamic = "force-dynamic";

export default function MobileHomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md items-center justify-center px-4 py-8">
      <HomeAuthStatus onLogout={logoutAction} />
    </main>
  );
}

