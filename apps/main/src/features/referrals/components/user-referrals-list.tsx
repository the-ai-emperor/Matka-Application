"use client";

import * as React from "react";
import {
  IconBrandWhatsapp,
  IconCalendar,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconInfoCircle,
  IconUsers,
} from "@tabler/icons-react";
import { PhoneLink } from "@repo/common/components/phone-link";
import { siteConfig } from "@repo/config";
import type { UserInvitedFriendItem } from "@repo/referrals/types";
import { Button } from "@repo/ui/components/ui/button";

interface UserReferralsListProps {
  referrals: UserInvitedFriendItem[];
  referralCode?: string;
}

const PAGE_SIZE = 5;

function getFriendReminderWhatsAppUrl(
  friendName: string,
  referralCode?: string,
): string {
  const text = `Hi ${friendName || "Friend"}, make your first deposit on ${siteConfig.name} using code ${referralCode || ""} to complete your referral and unlock rewards!`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function UserReferralsList({
  referrals,
  referralCode,
}: UserReferralsListProps) {
  const [currentPage, setCurrentPage] = React.useState(1);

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
        <div className="flex items-start gap-2.5 rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs">
          <IconInfoCircle className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="space-y-0.5">
            <span className="block font-semibold text-foreground">
              How Referral Rewards Work
            </span>
            <span className="block text-[11px] leading-relaxed text-muted-foreground">
              You will receive your referral bonus automatically as soon as your
              invited friend makes their first successful deposit!
            </span>
          </div>
        </div>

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
      <div className="flex items-start gap-2.5 rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs">
        <IconInfoCircle className="mt-0.5 size-4 shrink-0 text-primary" />
        <div className="space-y-0.5">
          <span className="block font-semibold text-foreground">
            How Referral Rewards Work
          </span>
          <span className="block text-[11px] leading-relaxed text-muted-foreground">
            You will receive your referral bonus once your invited friend makes
            a successful deposit. Remind them to deposit to win rewards!
          </span>
        </div>
      </div>

      <div className="divide-y divide-border/50 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-2xs">
        {currentItems.map((r) => {
          const dateStr = new Date(r.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          });

          const isSuccess = r.status === "success";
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

              <div className="flex items-center justify-between gap-2 border-t border-dashed border-border/50 pt-2">
                {isSuccess ? (
                  <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                    ✓ Friend deposited successfully • Bonus rewarded
                  </span>
                ) : (
                  <>
                    <span className="truncate text-[10px] text-muted-foreground">
                      Deposit pending • Tell friend to deposit to win!
                    </span>
                    <a
                      href={getFriendReminderWhatsAppUrl(r.name, referralCode)}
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

