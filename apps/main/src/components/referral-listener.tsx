"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { PENDING_REFERRAL_STORAGE_KEY } from "@repo/auth/components/register-form";

function ReferralTrackerInner() {
  const searchParams = useSearchParams();

  React.useEffect(() => {
    try {
      const ref = searchParams?.get("ref");
      if (ref && ref.trim()) {
        const clean = ref.trim().toUpperCase();
        localStorage.setItem(PENDING_REFERRAL_STORAGE_KEY, clean);
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [searchParams]);

  return null;
}

export function ReferralListener() {
  return (
    <React.Suspense fallback={null}>
      <ReferralTrackerInner />
    </React.Suspense>
  );
}

