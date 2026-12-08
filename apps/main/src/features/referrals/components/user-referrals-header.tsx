"use client";

import * as React from "react";
import {
  IconBrandWhatsapp,
  IconCheck,
  IconCopy,
  IconTrophy,
  IconUsers,
} from "@tabler/icons-react";
import { siteConfig } from "@repo/config";
import type { UserReferralSummary } from "@repo/referrals/types";
import { formatRupees } from "@repo/transactions/utils";

interface UserReferralsHeaderProps {
  profile: UserReferralSummary;
  siteUrl: string;
}

export function UserReferralsHeader({
  profile,
  siteUrl,
}: UserReferralsHeaderProps) {
  const [copiedCode, setCopiedCode] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);

  const baseUrl =
    typeof window !== "undefined" ? window.location.origin : siteUrl;
  const referralLink = profile.code
    ? `${baseUrl}/register?ref=${encodeURIComponent(profile.code)}`
    : `${baseUrl}/register`;
  const shareText = `Join me on ${siteConfig.name} and play exciting market games! Register with my referral code: ${profile.code}\n${referralLink}`;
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
              Refer &amp; Earn
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/60 px-2.5 py-1 text-[11px] font-semibold text-foreground">
            <IconUsers className="size-3 shrink-0 text-primary" />
            <span>{profile.totalReferrals} Referrals</span>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            <IconTrophy className="size-3 shrink-0" />
            <span>{formatRupees(profile.totalEarningsRupees)} Won</span>
          </div>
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

