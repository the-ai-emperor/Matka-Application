import { AuthGuard } from "@/features/auth/components/auth-guard";
import { HomeAuthStatus } from "@/features/auth/components/home-auth-status";

export default function HomePage() {
  return (
    <AuthGuard>
      <HomeAuthStatus />
    </AuthGuard>
  );
}
