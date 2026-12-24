"use client";

import * as React from "react";
import { IconBellRinging } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";

const STORAGE_KEY = "rk-notification-permission-prompt";

type WebViewWindow = Window & {
  ReactNativeWebView?: {
    postMessage?: (message: string) => void;
  };
  AndroidNotification?: {
    requestPermission?: () => void;
  };
};

function readStoredStatus(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeStatus(status: "granted" | "denied" | "dismissed"): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, status);
  } catch {
    // Ignore storage errors
  }
}

function shouldShowPrompt(): boolean {
  if (typeof window === "undefined") return false;
  const stored = readStoredStatus();
  if (stored === "granted" || stored === "denied" || stored === "dismissed") {
    return false;
  }

  if ("Notification" in window) {
    return window.Notification.permission === "default";
  }

  // In WebView environments where window.Notification may not exist, still
  // show the dialog so native permission bridges can handle the request.
  return true;
}

export interface NotificationPermissionPromptProps {
  delayMs?: number;
}

export function NotificationPermissionPrompt({
  delayMs = 1200,
}: NotificationPermissionPromptProps) {
  const [open, setOpen] = React.useState(false);
  const [isRequesting, setIsRequesting] = React.useState(false);

  React.useEffect(() => {
    if (!shouldShowPrompt()) return;
    const timer = window.setTimeout(() => {
      setOpen(true);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs]);

  const handleAllow = async () => {
    setIsRequesting(true);
    try {
      const win = window as WebViewWindow;

      if (typeof win.AndroidNotification?.requestPermission === "function") {
        win.AndroidNotification.requestPermission();
        storeStatus("granted");
        setOpen(false);
        return;
      }

      if (typeof win.ReactNativeWebView?.postMessage === "function") {
        win.ReactNativeWebView.postMessage(
          JSON.stringify({ type: "REQUEST_NOTIFICATION_PERMISSION" }),
        );
        storeStatus("granted");
        setOpen(false);
        return;
      }

      if (
        "Notification" in window &&
        typeof window.Notification.requestPermission === "function"
      ) {
        const result = await window.Notification.requestPermission();
        storeStatus(result === "granted" ? "granted" : "denied");
      } else {
        storeStatus("granted");
      }
      setOpen(false);
    } catch {
      storeStatus("dismissed");
      setOpen(false);
    } finally {
      setIsRequesting(false);
    }
  };

  const handleDismiss = () => {
    storeStatus("dismissed");
    setOpen(false);
  };

  return (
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
  );
}
