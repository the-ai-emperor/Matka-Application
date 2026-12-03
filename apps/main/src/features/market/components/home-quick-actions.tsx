"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconBrandWhatsapp,
  IconCirclePlus,
  IconPhone,
} from "@tabler/icons-react";
import { useAction } from "next-safe-action/hooks";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import { siteConfig } from "@repo/config";
import type { UserFundsSettings } from "@repo/transactions/types";
import { cn } from "@repo/ui/lib/utils";
import { getFundsSummaryAction } from "@/features/funds/actions/funds.actions";
import { DepositModal } from "@/features/funds/components/deposit-modal";

export interface HomeQuickActionsProps {
  fundsSettings: UserFundsSettings;
  lowBalanceThreshold: number;
  referralCode?: string | null;
  siteUrl?: string;
}

export function HomeQuickActions({
  fundsSettings,
  lowBalanceThreshold,
  referralCode,
  siteUrl = "",
}: HomeQuickActionsProps) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [isDepositOpen, setIsDepositOpen] = React.useState(false);

  const { executeAsync: executeSummary } = useAction(getFundsSummaryAction);

  const isActive = user ? user.isActive : true;
  const isWalletActive = user ? user.walletStatus === "active" : true;
  const balance = user?.balance ?? 0;
  const isLowBalance = Boolean(user) && balance < lowBalanceThreshold;

  const baseUrl = siteUrl || siteConfig.url;
  const referralLink = referralCode
    ? `${baseUrl}/register?ref=${encodeURIComponent(referralCode)}`
    : `${baseUrl}/register`;
  const shareText = referralCode
    ? `Join me on ${siteConfig.name} and play exciting market games! Sign up with my referral code: ${referralCode}\n${referralLink}`
    : `Join me on ${siteConfig.name} and play exciting market games!\n${referralLink}`;
  const whatsappReferUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const handleDepositClick = () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setIsDepositOpen(true);
  };

  const handleReferClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!user) {
      e.preventDefault();
      router.push("/login");
    }
  };

  const handleDepositSuccess = async () => {
    const res = await executeSummary();
    const state = useAuthStore.getState();
    if (res?.data && state.user && state.token) {
      state.setSession({
        token: state.token,
        user: {
          ...state.user,
          balance: res.data.walletBalance,
          walletStatus: res.data.walletStatus,
          isActive: res.data.isAccountActive,
        },
      });
    }
  };

  return (
    <>
      <div
        className={cn(
          "grid gap-2 select-none sm:gap-3",
          isActive ? "grid-cols-3" : "grid-cols-1",
        )}
      >
        <Link
          href="/more/support"
          className="group relative flex cursor-pointer flex-row items-center justify-start gap-2 overflow-hidden rounded-xl border-2 border-border bg-gradient-to-r from-emerald-500/10 via-card to-card p-2 text-left shadow-2xs transition-all hover:border-emerald-500/60 hover:shadow-xs active:scale-95 sm:gap-2.5 sm:p-2.5"
          title="24/7 WhatsApp Support"
        >
          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/15 text-emerald-600 transition-transform group-hover:scale-105 sm:size-8 dark:text-emerald-400">
            <IconPhone className="size-4 sm:size-4.5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[11px] leading-tight font-bold text-foreground sm:text-xs">
              Contact Support &amp; Help
            </p>
          </div>
        </Link>

        {isActive && (
          <>
            {/* Deposit: Red & Blinking if low balance, else Green */}
            <button
              type="button"
              onClick={handleDepositClick}
              disabled={!isWalletActive}
              className={cn(
                "group relative flex cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border-2 p-2 text-center shadow-2xs transition-all active:scale-95 disabled:pointer-events-none disabled:opacity-50 sm:flex-row sm:items-center sm:justify-start sm:gap-2.5 sm:p-2.5 sm:text-left",
                user && isLowBalance
                  ? "animate-blink-danger border-rose-500/60 bg-gradient-to-b from-rose-500/25 via-card to-card hover:border-rose-400 sm:bg-gradient-to-r"
                  : "border-border bg-gradient-to-b from-emerald-500/20 via-card to-card hover:border-emerald-500/60 sm:bg-gradient-to-r",
              )}
              title={
                !isWalletActive
                  ? "Wallet Frozen"
                  : isLowBalance
                    ? "Low Balance! Click to Deposit"
                    : "Deposit Funds Instantly"
              }
            >
              <div
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-lg border transition-transform group-hover:scale-105 sm:size-8",
                  user && isLowBalance
                    ? "border-rose-500/60 bg-rose-500/30 text-rose-500 dark:text-rose-300"
                    : "border-emerald-500/50 bg-emerald-500/20 text-emerald-600",
                )}
              >
                <IconCirclePlus className="size-4 sm:size-4.5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[11px] leading-tight font-bold text-foreground sm:text-xs">
                  Deposit
                </p>
                <p
                  className={cn(
                    "mt-0.5 block truncate text-[9px] leading-tight font-semibold sm:text-[10px]",
                    user && isLowBalance
                      ? "font-bold text-rose-500 dark:text-rose-400"
                      : "text-emerald-600 dark:text-emerald-400",
                  )}
                >
                  {!isWalletActive
                    ? "Frozen"
                    : user && isLowBalance
                      ? "Low Balance"
                      : "Add Funds"}
                </p>
              </div>
            </button>

            {/* Refer on WhatsApp */}
            <a
              href={whatsappReferUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleReferClick}
              className="group relative flex cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border-2 border-border bg-gradient-to-b from-emerald-500/10 via-card to-card p-2 text-center shadow-2xs transition-all hover:border-emerald-500/60 hover:shadow-xs active:scale-95 sm:flex-row sm:items-center sm:justify-start sm:gap-2.5 sm:bg-gradient-to-r sm:p-2.5 sm:text-left"
              title="Refer Friends on WhatsApp"
            >
              <div className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/15 text-emerald-600 transition-transform group-hover:scale-105 sm:size-8 dark:text-emerald-400">
                <IconBrandWhatsapp className="size-4 sm:size-4.5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[11px] leading-tight font-bold text-foreground sm:text-xs">
                  Refer
                </p>
              </div>
            </a>
          </>
        )}
      </div>

      {user && (
        <DepositModal
          isOpen={isDepositOpen}
          onClose={() => setIsDepositOpen(false)}
          settings={fundsSettings}
          onSuccess={() => void handleDepositSuccess()}
        />
      )}
    </>
  );
}
