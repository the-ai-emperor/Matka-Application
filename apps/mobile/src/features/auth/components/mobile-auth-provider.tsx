"use client";

import * as React from "react";
import { AuthBootstrap } from "@repo/auth/components/auth-bootstrap";
import { ReferralListener } from "@repo/auth/components/referral-listener";
import { mobileGetSessionApi } from "@/lib/mobile-api";

export function MobileAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ReferralListener />
      <AuthBootstrap onGetSession={mobileGetSessionApi}>
        {children}
      </AuthBootstrap>
    </>
  );
}

