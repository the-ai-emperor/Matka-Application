"use client";

import * as React from "react";
import { NotificationPermissionPrompt } from "@repo/common/components/notification-permission-prompt";
import { envs, siteConfig } from "@repo/config";

const FIREBASE_WEB_CONFIG = {
  apiKey: envs.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: envs.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: envs.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: envs.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: envs.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: envs.NEXT_PUBLIC_FIREBASE_APP_ID,
  vapidKey: envs.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
};

export function LandingNotificationsClient() {
  return (
    <NotificationPermissionPrompt
      app="landing"
      apiUrl={siteConfig.apps.apiUrl}
      firebaseConfig={FIREBASE_WEB_CONFIG}
    />
  );
}

