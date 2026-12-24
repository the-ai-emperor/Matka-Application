"use client";

import * as React from "react";
import Link from "next/link";
import { useApiAction as useAction } from "@/lib/api-client";
import {
  IconAlertCircle,
  IconArrowLeft,
  IconCheck,
  IconCopy,
  IconExternalLink,
} from "@tabler/icons-react";
import { PhoneLink } from "@repo/common/components/phone-link";
import type { AdminReferralItem } from "@repo/referrals/types";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { getReferralDetailsAction } from "../actions/admin-referrals.actions";

export interface AdminReferralDetailViewProps {
  referralId: string;
  initialReferral?: AdminReferralItem | null;
}

export function AdminReferralDetailView({
  referralId,
  initialReferral = null,
}: AdminReferralDetailViewProps) {
  const [referral, setReferral] = React.useState<AdminReferralItem | null>(
    initialReferral,
  );
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);
  const skippedInitialRef = React.useRef(initialReferral !== null);

  const { executeAsync, isExecuting } = useAction(getReferralDetailsAction);

  React.useEffect(() => {
    if (skippedInitialRef.current) {
      skippedInitialRef.current = false;
      return;
    }

    let cancelled = false;
    async function load() {
      const res = await executeAsync({ id: referralId });
      if (cancelled) return;
      if (res?.serverError?.message) {
        setErrorMsg(res.serverError.message);
        return;
      }
      setReferral(res?.data ?? null);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [executeAsync, referralId]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyLink = (code: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const link = `${origin}/register?ref=${encodeURIComponent(code)}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (isExecuting && !referral) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 border-b border-border/40 pb-2">
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/referrals" />}
            className="h-8 gap-1.5 text-xs"
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back to Referrals</span>
          </Button>
          <Skeleton className="h-6 w-40 rounded" />
        </div>
        <Skeleton className="h-24 w-full rounded-xl" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (errorMsg || !referral) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/referrals" />}
            className="h-8 gap-1.5 text-xs"
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back to Referrals</span>
          </Button>
        </div>
        <div className="space-y-2 rounded-xl border border-destructive/20 bg-destructive/5 p-8 text-center">
          <IconAlertCircle className="mx-auto size-6 text-destructive" />
          <p className="text-sm font-semibold text-foreground">
            Referral not found
          </p>
          <p className="text-xs text-muted-foreground">
            {errorMsg || `No referral found with ID ${referralId}`}
          </p>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/referrals" />}
            className="mt-2 text-xs"
          >
            Back to Referrals Network
          </Button>
        </div>
      </div>
    );
  }

  const dateStr = new Date(referral.createdAt).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="space-y-4">
      {/* Header with Back button */}
      <div className="flex items-center justify-between gap-3 border-b border-border/40 pb-2">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/referrals" />}
            className="h-8 gap-1.5 text-xs"
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back to Referrals</span>
          </Button>
          <div>
            <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Referral Record
            </h1>
            <p className="font-mono text-xs text-muted-foreground">
              {referral.id}
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className={`px-3 py-1 text-xs font-semibold capitalize ${
            referral.status === "success"
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
              : referral.status === "active"
                ? "border-blue-500/20 bg-blue-500/10 text-blue-500"
                : "border-border/40 bg-muted text-muted-foreground"
          }`}
        >
          {referral.status}
        </Badge>
      </div>

      {/* Code Banner */}
      <Card className="rounded-xl border border-border/70 bg-card">
        <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Referral Invitation Code
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-primary/20 bg-primary/10 px-3 py-1 font-mono text-xl font-bold text-primary">
                {referral.referralCode}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleCopyCode(referral.referralCode)}
                className="h-8 cursor-pointer gap-1.5 text-xs"
                title="Copy code"
              >
                {copied ? (
                  <IconCheck className="size-3.5 text-emerald-500" />
                ) : (
                  <IconCopy className="size-3.5" />
                )}
                <span>{copied ? "Copied" : "Copy Code"}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleCopyLink(referral.referralCode)}
                className="h-8 cursor-pointer gap-1.5 text-xs"
                title="Copy full referral registration link"
              >
                {copiedLink ? (
                  <IconCheck className="size-3.5 text-emerald-500" />
                ) : (
                  <IconCopy className="size-3.5" />
                )}
                <span>{copiedLink ? "Link Copied" : "Copy Link"}</span>
              </Button>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <span className="block text-xs text-muted-foreground">
              Invited Timestamp
            </span>
            <span className="font-mono text-xs font-medium text-foreground">
              {dateStr}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Referrer & Referred User Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Referrer (Partner) */}
        <Card className="rounded-xl border border-border/70 bg-card">
          <CardContent className="space-y-3 p-4 text-xs">
            <div className="flex items-center justify-between border-b border-border/40 pb-2">
              <h3 className="text-sm font-semibold text-foreground">
                Referrer (Partner / Inviter)
              </h3>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">User Name:</span>
              <Link
                href={`/user/detail?id=${encodeURIComponent(referral.referrer.id)}`}
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                <span>{referral.referrer.name}</span>
                <IconExternalLink className="size-3" />
              </Link>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Phone Number:</span>
              <PhoneLink
                phone={referral.referrer.phone}
                textClassName="font-medium"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">User ID:</span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {referral.referrer.id}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Referred User */}
        <Card className="rounded-xl border border-border/70 bg-card">
          <CardContent className="space-y-3 p-4 text-xs">
            <div className="flex items-center justify-between border-b border-border/40 pb-2">
              <h3 className="text-sm font-semibold text-foreground">
                Referred User (New Player)
              </h3>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">User Name:</span>
              <Link
                href={`/user/detail?id=${encodeURIComponent(referral.referredUser.id)}`}
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                <span>{referral.referredUser.name}</span>
                <IconExternalLink className="size-3" />
              </Link>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Phone Number:</span>
              <PhoneLink
                phone={referral.referredUser.phone}
                textClassName="font-medium"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">User ID:</span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {referral.referredUser.id}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
