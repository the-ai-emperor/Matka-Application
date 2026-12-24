"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconBrandWhatsapp,
  IconCalendar,
  IconCheck,
  IconChevronRight,
  IconClock,
  IconCopy,
  IconEdit,
  IconHash,
  IconKey,
  IconLogout,
  IconRefresh,
  type TablerIcon,
} from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { cn } from "@repo/ui/lib/utils";
import { PhoneLink } from "./phone-link";
import type { ReferralViewMode, SharedReferralSummary } from "./referral-views";

export interface ProfileMetaChipsProps {
  joinDate: string;
  userId: string;
}

export function ProfileMetaChips({ joinDate, userId }: ProfileMetaChipsProps) {
  const [copiedId, setCopiedId] = React.useState(false);

  const handleCopyId = () => {
    navigator.clipboard.writeText(userId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  return (
    <div className="grid grid-cols-2 gap-2 pt-3 text-xs">
      <div className="flex items-center gap-2 rounded-xl border border-border/40 bg-background/50 p-2">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <IconCalendar className="size-3.5" />
        </div>
        <div className="min-w-0">
          <span className="block text-[10px] leading-tight text-muted-foreground">
            Joined Date
          </span>
          <span className="block truncate text-xs font-semibold text-foreground">
            {joinDate}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-border/40 bg-background/50 p-2">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <IconHash className="size-3.5" />
        </div>
        <div className="min-w-0 flex-1">
          <span className="block text-[10px] leading-tight text-muted-foreground">
            User ID
          </span>
          <button
            type="button"
            onClick={handleCopyId}
            className="flex cursor-pointer items-center gap-1 truncate text-left font-mono text-xs font-semibold text-foreground transition-colors hover:text-primary"
          >
            <span>#{userId.slice(0, 8)}</span>
            {copiedId ? (
              <IconCheck className="size-2.5 shrink-0 text-emerald-500" />
            ) : (
              <IconCopy className="size-2.5 shrink-0 text-muted-foreground" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export interface ProfileHeaderUser {
  id: string;
  name?: string | null;
  phone: string;
  createdAt?: string | null;
  isVerified?: boolean;
}

export interface ProfileHeaderCardProps {
  user: ProfileHeaderUser;
  onEditProfile: () => void;
}

export function ProfileHeaderCard({
  user,
  onEditProfile,
}: ProfileHeaderCardProps) {
  const initial = (user.name || user.phone || "P").charAt(0).toUpperCase();

  const formattedJoinDate = React.useMemo(() => {
    if (!user.createdAt) return "Member";
    const d = new Date(user.createdAt);
    return Number.isNaN(d.getTime())
      ? "Member"
      : d.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  }, [user.createdAt]);

  return (
    <Card className="relative overflow-hidden border border-primary/20 bg-gradient-to-b from-primary/10 via-primary/5 to-card shadow-xs">
      <CardContent className="space-y-3.5 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative shrink-0">
              <div className="flex size-14 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary/90 to-primary/70 text-xl font-black text-primary-foreground shadow-md ring-2 ring-primary/30 select-none">
                <span>{initial}</span>
              </div>
              <div
                className={cn(
                  "absolute -right-1 -bottom-1 flex size-4 items-center justify-center rounded-full text-[9px] text-white ring-2 ring-card",
                  user.isVerified ? "bg-emerald-500" : "bg-amber-500",
                )}
                title={
                  user.isVerified ? "Verified Account" : "Unverified Account"
                }
              >
                {user.isVerified ? (
                  <IconCheck className="size-2.5 stroke-[3]" />
                ) : (
                  <IconClock className="size-2.5 stroke-[3]" />
                )}
              </div>
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="truncate text-base font-bold tracking-tight text-foreground">
                  {user.name || "User"}
                </h2>
              </div>

              <div className="flex items-center text-xs text-muted-foreground">
                <PhoneLink
                  phone={user.phone}
                  textClassName="text-xs text-muted-foreground"
                />
              </div>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={onEditProfile}
            className="h-8 shrink-0 gap-1 rounded-lg border-border/80 bg-card/80 px-2.5 text-xs font-semibold shadow-2xs transition-all hover:bg-accent active:scale-95"
          >
            <IconEdit className="size-3.5 text-muted-foreground" />
            <span>Edit</span>
          </Button>
        </div>

        <ProfileMetaChips
          joinDate={formattedJoinDate}
          userId={user.id}
        />
      </CardContent>
    </Card>
  );
}

export interface ProfileQuickLinkItem {
  title: string;
  href: string;
  icon: TablerIcon;
}

export interface ProfileQuickLinksProps {
  links: readonly ProfileQuickLinkItem[];
  onSignOut: () => void;
  isSigningOut: boolean;
}

export function ProfileQuickLinks({
  links,
  onSignOut,
  isSigningOut,
}: ProfileQuickLinksProps) {
  return (
    <Card
      className="border-border/70 shadow-xs"
      size="sm"
    >
      <CardContent className="space-y-1 p-2">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className="group flex w-full items-center justify-between gap-3 rounded-lg p-2.5 transition-colors hover:bg-muted/40 active:scale-[0.99]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                  <Icon className="size-4" />
                </div>
                <h4 className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                  {link.title}
                </h4>
              </div>

              <IconChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
            </Link>
          );
        })}

        <div className="px-0.5 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onSignOut}
            disabled={isSigningOut}
            className="h-9 w-full gap-1.5 border-destructive/30 text-xs font-medium text-destructive hover:bg-destructive/10"
          >
            <IconLogout className="size-4" />
            <span>{isSigningOut ? "Signing Out..." : "Sign Out"}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export interface ProfileSecurityCardProps {
  onChangePassword: () => void;
  onResetPassword: () => void;
}

export function ProfileSecurityCard({
  onChangePassword,
  onResetPassword,
}: ProfileSecurityCardProps) {
  const items = [
    {
      title: "Change Password",
      icon: IconKey,
      action: onChangePassword,
    },
    {
      title: "Reset Password via OTP",
      icon: IconRefresh,
      action: onResetPassword,
    },
  ];

  return (
    <Card
      className="border-border/70 shadow-xs"
      size="sm"
    >
      <CardContent className="space-y-1 p-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              onClick={item.action}
              className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg p-2.5 text-left transition-colors hover:bg-muted/40 active:scale-[0.99]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/15">
                  <Icon className="size-4" />
                </div>
                <h4 className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                  {item.title}
                </h4>
              </div>

              <IconChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
            </button>
          );
        })}
      </CardContent>
    </Card>
  );
}

export interface ProfileReferralCardProps {
  initialSummary?: Pick<
    SharedReferralSummary,
    "code" | "totalReferrals"
  > | null;
  siteUrl?: string;
  appName: string;
  mode?: ReferralViewMode;
  loadSummary?: () => Promise<Pick<
    SharedReferralSummary,
    "code" | "totalReferrals"
  > | null>;
}

export function ProfileReferralCard({
  initialSummary = null,
  siteUrl = "",
  appName,
  mode = "full",
  loadSummary,
}: ProfileReferralCardProps) {
  const [summary, setSummary] = React.useState(initialSummary);
  const [isLoading, setIsLoading] = React.useState<boolean>(
    initialSummary === null && Boolean(loadSummary),
  );
  const [copiedCode, setCopiedCode] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [origin, setOrigin] = React.useState(siteUrl);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  React.useEffect(() => {
    if (initialSummary !== null || !loadSummary) return;
    let cancelled = false;
    void loadSummary()
      .then((res) => {
        if (!cancelled && res) {
          setSummary(res);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialSummary, loadSummary]);

  const copyToClipboard = async (text: string, isCode: boolean) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    if (isCode) {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const baseUrl = origin || siteUrl;
  const code = summary?.code ?? "";
  const referralLink = code
    ? `${baseUrl}/register?ref=${encodeURIComponent(code)}`
    : `${baseUrl}/register`;
  const isResultOnly = mode === "result-only";
  const shareText = isResultOnly
    ? code
      ? `Join me on ${appName} to check live market results! Sign up with my referral code: ${code}\n${referralLink}`
      : `Join me on ${appName} to check live market results!\n${referralLink}`
    : code
      ? `Join me on ${appName} and play exciting market games! Sign up with my referral code: ${code}\n${referralLink}`
      : `Join me on ${appName} and play exciting market games!\n${referralLink}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <Card
      className="border-border/70 shadow-xs"
      size="sm"
    >
      <CardContent className="p-3 sm:p-3.5">
        {isLoading && summary === null ? (
          <div className="space-y-2 py-2">
            <Skeleton className="h-4 w-3/4 rounded" />
            <Skeleton className="h-4 w-1/2 rounded" />
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col justify-center rounded-xl border border-border/60 bg-muted/20 p-2.5">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase">
                  Your Referral Code
                </span>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-mono text-sm font-black tracking-wider text-primary">
                    {code || "---"}
                  </span>
                  <button
                    type="button"
                    onClick={() => void copyToClipboard(code, true)}
                    className="flex size-6 cursor-pointer items-center justify-center rounded-md border border-border/70 bg-card text-foreground transition-colors hover:bg-muted"
                    title="Copy code"
                  >
                    {copiedCode ? (
                      <IconCheck className="size-3.5 text-emerald-500" />
                    ) : (
                      <IconCopy className="size-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-center rounded-xl border border-border/60 bg-muted/20 p-2.5">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase">
                  Total Referrals
                </span>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="font-mono text-base font-black text-foreground">
                    {summary?.totalReferrals ?? 0}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    Friends
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void copyToClipboard(referralLink, false)}
                className="h-9 w-full gap-1.5 text-xs font-semibold"
              >
                {copiedLink ? (
                  <IconCheck className="size-3.5 text-emerald-400" />
                ) : (
                  <IconCopy className="size-3.5" />
                )}
                <span>{copiedLink ? "Link Copied!" : "Copy Link"}</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  window.open(whatsappUrl, "_blank", "noopener,noreferrer")
                }
                className="h-9 w-full gap-1.5 border-emerald-500/30 bg-emerald-500/10 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300"
              >
                <IconBrandWhatsapp className="size-4" />
                <span>Share on WhatsApp</span>
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
