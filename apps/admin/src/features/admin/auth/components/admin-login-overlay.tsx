"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useApiAction as useAction } from "@/lib/api-client";
import { IconEye, IconEyeOff, IconLoader2 } from "@tabler/icons-react";
import { siteConfig } from "@repo/config";
import logo from "@repo/config/logo.png";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { Input } from "@repo/ui/components/ui/input";
import { useAdminAuthStore } from "@/lib/admin-auth-store";
import { adminLoginAction } from "../actions/admin-auth.actions";

export function AdminLoginOverlay() {
  const router = useRouter();
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const { executeAsync: execLogin, isExecuting } = useAction(adminLoginAction);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username.length < 2 || password.length < 2) {
      setErrorMsg("Username and password must be at least 2 characters");
      return;
    }

    setErrorMsg(null);
    const res = await execLogin({ username, password });

    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }

    if (res?.validationErrors) {
      setErrorMsg("Username and password must be at least 2 characters");
      return;
    }

    if (res?.data?.token) {
      useAdminAuthStore.getState().setSession(res.data);
      router.refresh();
      return;
    }

    setErrorMsg("Sign in failed. Please try again.");
  };

  return (
    <div className="fixed inset-0 z-50 flex min-h-screen w-full items-center justify-center bg-background px-4 py-8">
      <Card className="w-full max-w-sm border-border/80 bg-card/95 shadow-2xl backdrop-blur-md">
        <CardHeader className="justify-items-center gap-3 text-center">
          <div className="mx-auto flex size-16 items-center justify-center overflow-hidden rounded-2xl border border-border/80 bg-card p-2 shadow-sm">
            <Image
              src={logo}
              alt={siteConfig.name}
              width={64}
              height={64}
              className="size-full object-contain"
              priority
            />
          </div>
          <div className="space-y-0.5">
            <CardTitle className="font-heading text-xl font-bold">
              {siteConfig.name}
            </CardTitle>
            <p className="text-[11px] font-semibold tracking-wider text-primary uppercase">
              Admin Console
            </p>
          </div>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4"
          >
            {errorMsg ? (
              <div
                role="alert"
                className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
              >
                {errorMsg}
              </div>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-username"
                className="text-xs font-medium tracking-wider text-muted-foreground uppercase"
              >
                Username
              </label>
              <Input
                id="admin-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isExecuting}
                autoFocus
                className="h-10"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-password"
                className="text-xs font-medium tracking-wider text-muted-foreground uppercase"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <Input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isExecuting}
                  className="h-10 pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  tabIndex={-1}
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={isExecuting}
                  className="absolute right-1 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <IconEyeOff className="size-4" />
                  ) : (
                    <IconEye className="size-4" />
                  )}
                </Button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isExecuting}
              className="mt-1 h-10 w-full font-medium"
            >
              {isExecuting ? (
                <IconLoader2
                  data-icon="inline-start"
                  className="animate-spin"
                />
              ) : null}
              <span>Sign In</span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
