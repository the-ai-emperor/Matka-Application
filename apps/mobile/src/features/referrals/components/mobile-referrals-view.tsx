"use client";

import * as React from "react";
import {
  ApplyReferrerBox,
  UserReferralsHeader,
  UserReferralsList,
} from "@repo/common/components/referral-views";
import { siteConfig } from "@repo/config";
import { sanitizeClientErrorMessage } from "@repo/core/http";
import type { UserReferralsPageData } from "@repo/referrals/types";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { fetchMobileReferralsApi } from "@/lib/mobile-api";

export function MobileReferralsView() {
  const [data, setData] = React.useState<UserReferralsPageData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    let active = true;

    void fetchMobileReferralsApi(controller.signal)
      .then((res) => {
        if (!active) return;
        setData(res);
        setError(null);
      })
      .catch((err: unknown) => {
        if (
          !active ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          return;
        }
        setError(sanitizeClientErrorMessage(err));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-36 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card className="border-border/70 shadow-xs">
        <CardContent className="p-6 text-center text-xs text-muted-foreground">
          {error || "Unable to load referrals."}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 pb-6">
      <UserReferralsHeader
        profile={data.profile}
        siteUrl={siteConfig.url}
        appName={siteConfig.name}
        mode="result-only"
      />
      <ApplyReferrerBox
        referrerInfo={data.referrerInfo}
        mode="result-only"
      />
      <UserReferralsList
        referrals={data.referrals}
        referralCode={data.profile.code}
        appName={siteConfig.name}
        mode="result-only"
      />
    </div>
  );
}
