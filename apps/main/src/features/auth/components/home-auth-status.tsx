"use client";

import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { IconLogout } from "@tabler/icons-react";
import { formatDisplayPhone } from "@repo/auth/schemas";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { logoutAction } from "../actions/auth.actions";

export function HomeAuthStatus() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);
  const { executeAsync: execLogout, isExecuting } = useAction(logoutAction);

  const handleLogout = async () => {
    await execLogout();
    clearSession();
    router.replace("/login");
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md border-border/70 shadow-lg">
        <CardHeader>
          <CardTitle className="font-heading text-xl">
            Welcome, {user?.name ?? "User"}
          </CardTitle>
          <CardDescription>
            Signed in as {formatDisplayPhone(user?.phone)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            type="button"
            variant="outline"
            disabled={isExecuting}
            onClick={handleLogout}
            className="w-full"
          >
            <IconLogout data-icon="inline-start" />
            <span>Sign Out</span>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
