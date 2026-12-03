"use client";

import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { IconLogout } from "@tabler/icons-react";
import { PhoneLink } from "@repo/common/components/phone-link";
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
    <Card className="w-full border-border/70">
      <CardHeader>
        <CardTitle className="font-heading text-lg">
          {user?.name ?? "User"}
        </CardTitle>
        <CardDescription className="flex flex-wrap items-center gap-1.5">
          <PhoneLink phone={user?.phone} />
          <span>• {user?.userType ?? "user"}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          type="button"
          variant="outline"
          disabled={isExecuting}
          onClick={handleLogout}
          className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <IconLogout data-icon="inline-start" />
          <span>Sign Out</span>
        </Button>
      </CardContent>
    </Card>
  );
}
