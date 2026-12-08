"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { IconLogout } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { formatDisplayPhone } from "../schemas";
import { useAuthStore } from "../stores/auth-store";

export interface HomeAuthStatusProps {
  onLogout: () => Promise<unknown>;
  loginHref?: string;
}

export function HomeAuthStatus({
  onLogout,
  loginHref = "/login",
}: HomeAuthStatusProps) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [isExecuting, setIsExecuting] = React.useState(false);

  const handleLogout = async () => {
    setIsExecuting(true);
    try {
      await onLogout();
      clearSession();
      router.replace(loginHref);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <Card className="w-full border-border/70">
      <CardHeader>
        <CardTitle className="font-heading text-lg">
          {user?.name ?? "User"}
        </CardTitle>
        <CardDescription className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono">{formatDisplayPhone(user?.phone)}</span>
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

