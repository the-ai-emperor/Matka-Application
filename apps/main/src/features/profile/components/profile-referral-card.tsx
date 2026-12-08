"use client";

import * as React from "react";
import { useAction } from "next-safe-action/hooks";
import { IconBrandWhatsapp, IconCheck, IconCopy } from "@tabler/icons-react";
import { siteConfig } from "@repo/config";
import type { UserReferralSummary } from "@repo/referrals/types";
import { Button } from "@repo/ui/components/ui/button";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { getUserReferralSummaryAction } from "../actions/profile.actions";

interface ProfileReferralCardProps {
  initialSummary?: UserReferralSummary | null;
  siteUrl?: string;
}

export function ProfileReferralCard({
  initialSummary = null,
  siteUrl = "",
}: ProfileReferralCardProps) {
  const [summary, setSummary] = React.useState<UserReferralSummary | null>(
    initialSummary,
  );
  const [copiedCode, setCopiedCode] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [origin, setOrigin] = React.useState(siteUrl);
  const { executeAsync, isExecuting } = useAction(getUserReferralSummaryAction);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  React.useEffect(() => {
    if (initialSummary !== null) return;
    let cancelled = false;
    async function load() {
      const res = await executeAsync();
      if (!cancelled && res?.data) {
        setSummary(res.data);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [initialSummary, executeAsync]);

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
  const shareText = code
    ? `Join me on ${siteConfig.name} and play exciting market games! Sign up with my referral code: ${code}\n${referralLink}`
    : `Join me on ${siteConfig.name} and play exciting market games!\n${referralLink}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const handleShareWhatsApp = () => {
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  const isLoading = isExecuting && summary === null;

  return (
    <Card
      className="border-border/70 shadow-xs"
      size="sm"
    >
      <CardContent className="p-3 sm:p-3.5">
        {isLoading ? (
          <div className="space-y-2 py-2">
            <Skeleton className="h-4 w-3/4 rounded" />
            <Skeleton className="h-4 w-1/2 rounded" />
          </div>
        ) : (
          <div className="space-y-2.5">
            {/* Referral Code & Stats */}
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

            {/* Action Buttons: Copy Link & Share on WhatsApp */}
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
                onClick={handleShareWhatsApp}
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
