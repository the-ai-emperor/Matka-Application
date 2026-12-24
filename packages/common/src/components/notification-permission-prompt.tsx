"use client";

import * as React from "react";
import { IconBellRinging, IconX } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import {
  isAndroidWebView,
  requestNativeNotificationPermission,
} from "../lib/android-bridge";
import {
  getMissingFirebaseWebKeys,
  hasFirebaseWebConfig,
  registerWebFcmToken,
  subscribeForegroundNotifications,
  type FirebasePublicConfig,
  type InAppNotificationPayload,
} from "../lib/firebase-messaging";

const SESSION_DISMISS_KEY = "rk-notification-prompt-dismissed";
const ANDROID_GRANTED_KEY = "rk-android-notification-requested";

function isDismissedThisVisit(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

function markDismissedThisVisit(): void {
  try {
    window.sessionStorage.setItem(SESSION_DISMISS_KEY, "1");
  } catch {
    // Ignore storage errors
  }
}

function readPermissionState():
  | "ssr"
  | "default"
  | "granted"
  | "denied"
  | "webview" {
  if (typeof window === "undefined") return "ssr";
  if (isAndroidWebView()) {
    try {
      if (window.localStorage.getItem(ANDROID_GRANTED_KEY) === "1") {
        return "granted";
      }
    } catch {
      // Ignore storage errors
    }
    return "webview";
  }
  if ("Notification" in window) {
    return window.Notification.permission;
  }
  return "denied";
}

export interface NotificationPermissionPromptProps {
  app: "main" | "mobile" | "landing";
  apiUrl: string;
  firebaseConfig: FirebasePublicConfig;
  authToken?: string | null;
  delayMs?: number;
}

export function NotificationPermissionPrompt({
  app,
  apiUrl,
  firebaseConfig,
  authToken = null,
  delayMs = 1200,
}: NotificationPermissionPromptProps) {
  const [open, setOpen] = React.useState(false);
  const [isRequesting, setIsRequesting] = React.useState(false);
  const [deniedHint, setDeniedHint] = React.useState(false);
  const [isGranted, setIsGranted] = React.useState(false);
  const [banner, setBanner] = React.useState<InAppNotificationPayload | null>(
    null,
  );

  // Check permission on each visit on the client (never during SSR)
  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      const perm = readPermissionState();
      if (perm === "granted") {
        setIsGranted(true);
        return;
      }
      if (perm === "denied" || perm === "ssr") {
        return;
      }
      if (isDismissedThisVisit()) return;
      setOpen(true);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs]);

  // Once granted on Web, register/refresh token (including when authToken changes)
  React.useEffect(() => {
    if (!isGranted || isAndroidWebView()) return;
    if (!hasFirebaseWebConfig(firebaseConfig)) {
      console.warn(
        "[FCM] Missing env vars:",
        getMissingFirebaseWebKeys(firebaseConfig).join(", "),
      );
      return;
    }

    void registerWebFcmToken(firebaseConfig, {
      apiUrl,
      app,
      authToken,
    });
  }, [isGranted, apiUrl, app, authToken, firebaseConfig]);

  // Subscribe to foreground FCM messages for in-app notification banner
  React.useEffect(() => {
    if (!isGranted || isAndroidWebView()) return;
    if (!hasFirebaseWebConfig(firebaseConfig)) return;

    let active = true;
    let unsub: (() => void) | null = null;
    let hideTimer: number | null = null;

    void subscribeForegroundNotifications(firebaseConfig, (payload) => {
      if (!active) return;
      setBanner(payload);
      if (hideTimer) window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => {
        if (active) setBanner(null);
      }, 6000);
    }).then((fn) => {
      if (!active) {
        fn?.();
        return;
      }
      unsub = fn;
    });

    return () => {
      active = false;
      unsub?.();
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, [isGranted, firebaseConfig]);

  const handleAllow = async () => {
    setIsRequesting(true);
    setDeniedHint(false);
    try {
      if (isAndroidWebView()) {
        requestNativeNotificationPermission();
        try {
          window.localStorage.setItem(ANDROID_GRANTED_KEY, "1");
        } catch {
          // Ignore storage errors
        }
        setIsGranted(true);
        setOpen(false);
        return;
      }

      if (
        "Notification" in window &&
        typeof window.Notification.requestPermission === "function"
      ) {
        const result = await window.Notification.requestPermission();
        if (result === "granted") {
          setIsGranted(true);
          setOpen(false);
          return;
        }
        if (result === "denied") {
          setDeniedHint(true);
          return;
        }
      }

      setOpen(false);
    } catch {
      markDismissedThisVisit();
      setOpen(false);
    } finally {
      setIsRequesting(false);
    }
  };

  const handleDismiss = () => {
    markDismissedThisVisit();
    setOpen(false);
  };

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) handleDismiss();
        }}
      >
        <DialogContent className="max-w-xs gap-4 rounded-2xl p-5 sm:max-w-sm">
          <DialogHeader className="items-center gap-2 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">
              <IconBellRinging className="size-6" />
            </div>
            <DialogTitle className="text-base font-bold">
              Enable Notifications
            </DialogTitle>
            {deniedHint ? (
              <p className="pt-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                Notifications are blocked in browser settings. Enable them from
                your browser site settings.
              </p>
            ) : null}
          </DialogHeader>

          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <Button
              type="button"
              onClick={() => void handleAllow()}
              disabled={isRequesting}
              className="h-9 w-full font-semibold"
            >
              {isRequesting ? "Requesting..." : "Allow Notifications"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={handleDismiss}
              disabled={isRequesting}
              className="h-8 w-full text-xs text-muted-foreground"
            >
              Not Now
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {banner ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 right-4 left-4 z-50 mx-auto max-w-sm rounded-xl border border-primary/30 bg-card/95 p-3 shadow-lg backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                const target = banner.link;
                setBanner(null);
                if (target) {
                  window.location.href = target;
                }
              }}
              className="min-w-0 flex-1 cursor-pointer text-left"
            >
              <p className="truncate text-xs font-bold text-foreground">
                {banner.title}
              </p>
              {banner.body ? (
                <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
                  {banner.body}
                </p>
              ) : null}
            </button>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Dismiss notification"
              className="shrink-0 cursor-pointer rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <IconX className="size-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
