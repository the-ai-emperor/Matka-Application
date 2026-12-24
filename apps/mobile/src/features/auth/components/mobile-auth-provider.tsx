"use client";

import * as React from "react";
import { AuthBootstrap } from "@repo/auth/components/auth-bootstrap";
import { ReferralListener } from "@repo/auth/components/referral-listener";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import { NotificationPermissionPrompt } from "@repo/common/components/notification-permission-prompt";
import {
  clearAndroidBridgeUser,
  syncAndroidBridgeUser,
} from "@repo/common/lib/android-bridge";
import { envs, siteConfig } from "@repo/config";
import { mobileGetSessionApi } from "@/lib/mobile-api";

const FIREBASE_WEB_CONFIG = {
  apiKey: envs.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: envs.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: envs.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: envs.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: envs.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: envs.NEXT_PUBLIC_FIREBASE_APP_ID,
  vapidKey: envs.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
};

function MobileNotificationsSync() {
  const userId = useAuthStore((s) => s.user?.id);
  const token = useAuthStore((s) => s.token);
  const isInitialized = useAuthStore((s) => s.isInitialized);

  React.useEffect(() => {
    if (!isInitialized) return;
    if (userId) {
      syncAndroidBridgeUser(userId);
    } else {
      clearAndroidBridgeUser();
    }
  }, [isInitialized, userId]);

  return (
    <NotificationPermissionPrompt
      app="mobile"
      apiUrl={siteConfig.apps.apiUrl}
      firebaseConfig={FIREBASE_WEB_CONFIG}
      authToken={token}
    />
  );
}

export function MobileAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ReferralListener />
      <AuthBootstrap onGetSession={mobileGetSessionApi}>
        <MobileNotificationsSync />
        {children}
      </AuthBootstrap>
    </>
  );
}
