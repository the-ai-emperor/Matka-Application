"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconArrowRight,
  IconBrandWhatsapp,
  IconCalendar,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconCopy,
  IconInfoCircle,
  IconTrophy,
  IconUserCheck,
  IconUsers,
} from "@tabler/icons-react";
import { formatRupees } from "@repo/transactions/utils";
import { Button } from "@repo/ui/components/ui/button";
import { PhoneLink } from "./phone-link";

export type ReferralViewMode = "full" | "result-only";

export interface SharedReferralSummary {
  code: string;
  totalReferrals: number;
  totalEarningsRupees: number;
}

export interface SharedInvitedFriendItem {
  id: string;
  name: string;
  phone: string;
  status: string;
  createdAt: string;
}

export interface SharedReferrerInfo {
  isReferred: boolean;
  referrerName: string | null;
  referralCode: string | null;
  status: string | null;
}

export interface UserReferralsHeaderProps {
  profile: SharedReferralSummary;
  siteUrl: string;
  appName: string;
  mode?: ReferralViewMode;
}

export function UserReferralsHeader({
  profile,
  siteUrl,
  appName,
  mode = "full",
}: UserReferralsHeaderProps) {
  const [copiedCode, setCopiedCode] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);

  const isResultOnly = mode === "result-only";
  const baseUrl =
    typeof window !== "undefined" ? window.location.origin : siteUrl;
  const referralLink = profile.code
    ? `${baseUrl}/register?ref=${encodeURIComponent(profile.code)}`
    : `${baseUrl}/register`;
  const shareText = isResultOnly
    ? `Join me on ${appName} to check live market results! Register with my referral code: ${profile.code}\n${referralLink}`
    : `Join me on ${appName} and play exciting market games! Register with my referral code: ${profile.code}\n${referralLink}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const handleCopyCode = async () => {
    if (!profile.code) return;
    try {
      await navigator.clipboard.writeText(profile.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Clipboard may be unavailable
    }
  };

  const handleCopyLink = async () => {
    if (!referralLink) return;
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard may be unavailable
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold text-foreground">
              {isResultOnly ? "Referral Network" : "Refer & Earn"}
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/60 px-2.5 py-1 text-[11px] font-semibold text-foreground">
            <IconUsers className="size-3 shrink-0 text-primary" />
            <span>{profile.totalReferrals} Referrals</span>
          </div>

          {!isResultOnly ? (
            <div className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <IconTrophy className="size-3 shrink-0" />
              <span>{formatRupees(profile.totalEarningsRupees)} Won</span>
            </div>
          ) : null}
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-border/80 bg-gradient-to-br from-primary/10 via-card to-card p-3.5 shadow-xs">
        <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/30 p-2.5">
          <div>
            <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
              Referral Code
            </span>
            <span className="block font-mono text-lg leading-tight font-black tracking-widest text-primary">
              {profile.code || "------"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyCode()}
            className="flex cursor-pointer items-center gap-1 rounded-lg border border-border/70 bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-2xs transition-colors hover:bg-muted/50"
          >
            {copiedCode ? (
              <IconCheck className="size-3 text-emerald-500" />
            ) : (
              <IconCopy className="size-3" />
            )}
            <span>{copiedCode ? "Copied" : "Copy"}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border/70 bg-card px-3 py-2 text-xs font-semibold text-foreground shadow-2xs transition-colors hover:bg-muted/40"
          >
            {copiedLink ? (
              <IconCheck className="size-3.5 text-emerald-500" />
            ) : (
              <IconCopy className="size-3.5" />
            )}
            <span>{copiedLink ? "Link Copied!" : "Copy Link"}</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-600 shadow-2xs transition-colors hover:bg-emerald-500/20 dark:text-emerald-400"
          >
            <IconBrandWhatsapp className="size-4" />
            <span>WhatsApp Share</span>
          </a>
        </div>
      </div>
    </div>
  );
}

const PAGE_SIZE = 5;

function getFriendReminderWhatsAppUrl(
  friendName: string,
  appName: string,
  referralCode?: string,
): string {
  const text = `Hi ${friendName || "Friend"}, make your first deposit on ${appName} using code ${referralCode || ""} to complete your referral and unlock rewards!`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export interface UserReferralsListProps {
  referrals: SharedInvitedFriendItem[];
  referralCode?: string;
  appName: string;
  mode?: ReferralViewMode;
}

export function UserReferralsList({
  referrals,
  referralCode,
  appName,
  mode = "full",
}: UserReferralsListProps) {
  const [currentPage, setCurrentPage] = React.useState(1);
  const isResultOnly = mode === "result-only";

  const sortedReferrals = React.useMemo(
    () =>
      [...referrals].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [referrals],
  );

  const totalPages = Math.max(1, Math.ceil(sortedReferrals.length / PAGE_SIZE));
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const currentItems = sortedReferrals.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  if (sortedReferrals.length === 0) {
    return (
      <div className="space-y-3">
        {!isResultOnly ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs">
            <IconInfoCircle className="mt-0.5 size-4 shrink-0 text-primary" />
            <div className="space-y-0.5">
              <span className="block font-semibold text-foreground">
                How Referral Rewards Work
              </span>
              <span className="block text-[11px] leading-relaxed text-muted-foreground">
                You will receive your referral bonus automatically as soon as
                your invited friend makes their first successful deposit!
              </span>
            </div>
          </div>
        ) : null}

        <div className="space-y-2.5 rounded-2xl border border-dashed border-border/80 bg-card/60 p-8 text-center">
          <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <IconUsers className="size-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-foreground">
              No Friends Invited Yet
            </h4>
            <p className="mx-auto max-w-xs text-[11px] text-muted-foreground">
              Share your referral code above to start tracking your invited
              friends right here.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {!isResultOnly ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs">
          <IconInfoCircle className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="space-y-0.5">
            <span className="block font-semibold text-foreground">
              How Referral Rewards Work
            </span>
            <span className="block text-[11px] leading-relaxed text-muted-foreground">
              You will receive your referral bonus once your invited friend
              makes a successful deposit. Remind them to deposit to win rewards!
            </span>
          </div>
        </div>
      ) : null}

      <div className="divide-y divide-border/50 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-2xs">
        {currentItems.map((r) => {
          const dateStr = new Date(r.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          });

          const isCompleted = r.status === "success";
          const isActive = r.status === "active";

          return (
            <div
              key={r.id}
              className="space-y-2 p-3 transition-colors hover:bg-muted/30"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-xs font-bold text-primary">
                    {(r.name || "P").slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <span className="block truncate text-xs font-bold text-foreground">
                      {r.name}
                    </span>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
                      <IconCalendar className="size-3 shrink-0" />
                      <span>{dateStr}</span>
                      <span>•</span>
                      <PhoneLink
                        phone={r.phone}
                        textClassName="text-[10px] text-muted-foreground"
                      />
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${
                      isCompleted
                        ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : !isResultOnly && isActive
                          ? "border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                          : "border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <IconCheck className="size-3" />
                        <span>{isResultOnly ? "Completed" : "Success"}</span>
                      </>
                    ) : !isResultOnly && isActive ? (
                      <>
                        <IconClock className="size-3" />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <IconClock className="size-3" />
                        <span>{isResultOnly ? "Pending" : "Registered"}</span>
                      </>
                    )}
                  </span>
                </div>
              </div>

              {!isResultOnly ? (
                <div className="flex items-center justify-between gap-2 border-t border-dashed border-border/50 pt-2">
                  {isCompleted ? (
                    <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                      ✓ Friend deposited successfully • Bonus rewarded
                    </span>
                  ) : (
                    <>
                      <span className="truncate text-[10px] text-muted-foreground">
                        Deposit pending • Tell friend to deposit to win!
                      </span>
                      <a
                        href={getFriendReminderWhatsAppUrl(
                          r.name,
                          appName,
                          referralCode,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-600 transition-colors hover:bg-emerald-500/20 dark:text-emerald-400"
                      >
                        <IconBrandWhatsapp className="size-3" />
                        <span>Tell Friend to Deposit</span>
                      </a>
                    </>
                  )}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-1 pt-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="h-8 gap-1 text-xs"
          >
            <IconChevronLeft className="size-3.5" />
            Previous
          </Button>
          <span className="text-xs text-muted-foreground">
            {startIndex + 1} -{" "}
            {Math.min(startIndex + PAGE_SIZE, sortedReferrals.length)} of{" "}
            {sortedReferrals.length}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="h-8 gap-1 text-xs"
          >
            Next
            <IconChevronRight className="size-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
}

export function ApplyReferrerBox({
  referrerInfo,
  mode = "full",
}: {
  referrerInfo: SharedReferrerInfo | null;
  mode?: ReferralViewMode;
}) {
  if (!referrerInfo?.isReferred) return null;

  const isResultOnly = mode === "result-only";
  const status = referrerInfo.status;
  const isCompleted = status === "success";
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
              isCompleted
                ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : !isResultOnly && isActive
                  ? "border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                  : "border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400"
            }`}
          >
            {isCompleted ? (
              <>
                <IconCheck className="size-3" />
                <span>{isResultOnly ? "Completed" : "Success"}</span>
              </>
            ) : !isResultOnly && isActive ? (
              <>
                <IconClock className="size-3" />
                <span>Active</span>
              </>
            ) : (
              <>
                <IconClock className="size-3" />
                <span>{isResultOnly ? "Pending" : "Registered"}</span>
              </>
            )}
          </span>
        </div>
      </div>

      {!isResultOnly ? (
        <div className="flex flex-col justify-between gap-2 border-t border-border/50 pt-2 sm:flex-row sm:items-center">
          <div className="text-[11px] text-muted-foreground">
            {isCompleted ? (
              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                Deposit verified! Both you and your friend unlocked referral
                rewards.
              </span>
            ) : (
              <span>
                Make your first deposit to complete this referral and unlock
                your bonus!
              </span>
            )}
          </div>

          {!isCompleted && (
            <Link
              href="/funds"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              <span>Deposit Now</span>
              <IconArrowRight className="size-3" />
            </Link>
          )}
        </div>
      ) : null}
    </div>
  );
}

