"use client";

import * as React from "react";
import Link from "next/link";
import { IconCoins, IconPlus } from "@tabler/icons-react";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import { SharedAppNavbar } from "@repo/common/components/app-navbar";
import { siteConfig } from "@repo/config";
import logo from "@repo/config/logo.webp";
import { formatRupees } from "@repo/transactions/utils";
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

  const balancePill = isAccountActive ? (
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
  ) : null;

  return (
    <>
      <SharedAppNavbar
        brandName={siteConfig.name}
        logoSrc={logo.src}
        onOpenSidebar={() => setIsSidebarOpen(true)}
        rightSlot={balancePill}
      />
      <AppSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
    </>
  );
}
