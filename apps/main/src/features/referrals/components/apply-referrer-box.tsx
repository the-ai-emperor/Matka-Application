"use client";

import Link from "next/link";
import {
  IconArrowRight,
  IconCheck,
  IconClock,
  IconUserCheck,
} from "@tabler/icons-react";
import type { UserReferrerInfo } from "@repo/referrals/types";

export function ApplyReferrerBox({
  referrerInfo,
}: {
  referrerInfo: UserReferrerInfo | null;
}) {
  if (!referrerInfo?.isReferred) return null;

  const status = referrerInfo.status;
  const isSuccess = status === "success";
  const isActive = status === "active";

  return (
    <div className="space-y-2.5 rounded-2xl border border-border/80 bg-card p-3.5 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <IconUserCheck className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-xs font-bold text-foreground">
                Referred by {referrerInfo.referrerName || "Friend"}
              </span>
              <span className="rounded border border-primary/20 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-primary">
                {referrerInfo.referralCode}
              </span>
            </div>
            <span className="block text-[10px] text-muted-foreground">
              Your referral status with your inviter
            </span>
          </div>
        </div>

        <div className="shrink-0">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${
              isSuccess
                ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : isActive
                  ? "border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                  : "border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400"
            }`}
          >
            {isSuccess ? (
              <>
                <IconCheck className="size-3" />
                <span>Success</span>
              </>
            ) : isActive ? (
              <>
                <IconClock className="size-3" />
                <span>Active</span>
              </>
            ) : (
              <>
                <IconClock className="size-3" />
                <span>Registered</span>
              </>
            )}
          </span>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-2 border-t border-border/50 pt-2 sm:flex-row sm:items-center">
        <div className="text-[11px] text-muted-foreground">
          {isSuccess ? (
            <span className="font-medium text-emerald-600 dark:text-emerald-400">
              Deposit verified! Both you and your friend unlocked referral
              rewards.
            </span>
          ) : (
            <span>
              Make your first deposit to complete this referral and unlock your
              bonus!
            </span>
          )}
        </div>

        {!isSuccess && (
          <Link
            href="/funds"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            <span>Deposit Now</span>
            <IconArrowRight className="size-3" />
          </Link>
        )}
      </div>
    </div>
  );
}

