"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { IconCoins, IconMenu2, IconPlus } from "@tabler/icons-react";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import { siteConfig } from "@repo/config";
import logo from "@repo/config/logo.png";
import { formatRupees } from "@repo/transactions/utils";
import { Button } from "@repo/ui/components/ui/button";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { cn } from "@repo/ui/lib/utils";
import { AppSidebar } from "./app-sidebar";

export function AppNavbar({
  lowBalanceThreshold = 100,
}: {
  lowBalanceThreshold?: number;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const user = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  const balance = user?.balance ?? 0;
  const isLowBalance = Boolean(user) && balance < lowBalanceThreshold;
  const isWalletActive = user ? user.walletStatus === "active" : true;
  const isAccountActive = user ? user.isActive : true;

  return (
    <>
      <header className="sticky top-0 z-40 h-14 w-full shrink-0 border-b border-border/60 bg-background/85 px-3 backdrop-blur-md select-none sm:px-4 md:px-6">
        <div className="mx-auto flex h-full w-full max-w-4xl items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open menu"
              className="-ml-1"
            >
              <IconMenu2 className="size-5" />
            </Button>

            <Link
              href="/"
              className="group flex items-center gap-2 transition-opacity hover:opacity-90"
            >
              <div className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border/70 bg-card/60 p-0.5 shadow-xs backdrop-blur-xs">
                <Image
                  src={logo}
                  alt={siteConfig.name}
                  width={32}
                  height={32}
                  className="size-full object-contain"
                  priority
                />
              </div>
              <span className="text-sm leading-tight font-bold tracking-tight text-foreground">
                {siteConfig.name}
              </span>
            </Link>
          </div>

          {isAccountActive ? (
            <Link
              href="/funds"
              title={
                !isWalletActive
                  ? "Wallet Frozen"
                  : isLowBalance
                    ? "Low Balance! Click to Deposit"
                    : "Available Balance"
              }
              className={cn(
                "group flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold shadow-xs transition-all active:scale-95",
                user
                  ? isLowBalance || !isWalletActive
                    ? "animate-blink-danger border-rose-500/80 bg-rose-500/20 text-rose-500 hover:bg-rose-500/30 dark:text-rose-300"
                    : "border-emerald-500/60 bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 dark:text-emerald-300"
                  : "border-primary/30 bg-primary/10 text-primary hover:bg-primary/20",
              )}
            >
              <IconCoins
                className={cn(
                  "size-3.5 shrink-0",
                  user
                    ? isLowBalance || !isWalletActive
                      ? "text-rose-500 dark:text-rose-400"
                      : "text-emerald-500 dark:text-emerald-400"
                    : "text-primary",
                )}
              />
              {!isInitialized ? (
                <Skeleton className="h-3.5 w-12 rounded" />
              ) : (
                <span
                  className={cn(
                    "font-mono font-bold tracking-tight",
                    isLowBalance || !isWalletActive
                      ? "text-rose-600 dark:text-rose-200"
                      : "text-foreground",
                  )}
                >
                  {formatRupees(balance)}
                </span>
              )}
              <div
                className={cn(
                  "ml-0.5 flex size-4 items-center justify-center rounded-full transition-colors",
                  user
                    ? isLowBalance || !isWalletActive
                      ? "bg-rose-500/40 text-white"
                      : "bg-emerald-500/30 text-emerald-700 group-hover:bg-emerald-500 group-hover:text-white dark:text-emerald-200"
                    : "bg-primary/20 text-primary group-hover:bg-primary group-hover:text-primary-foreground",
                )}
              >
                <IconPlus className="size-2.5" />
              </div>
            </Link>
          ) : null}
        </div>
      </header>

      <AppSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
    </>
  );
}
