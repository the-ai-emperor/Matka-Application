"use client";

import * as React from "react";
import { IconChartBar, IconTrophy } from "@tabler/icons-react";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import { cn } from "@repo/ui/lib/utils";
import { syncAndroidBridgeNotificationPrefs } from "../lib/android-bridge";
import { syncWebFcmPreferences } from "../lib/firebase-messaging";

export interface NotificationPreferences {
  betWin: boolean;
  marketResult: boolean;
}

const DEFAULT_PREFS: NotificationPreferences = {
  betWin: true,
  marketResult: true,
};

const STORAGE_KEY = "rk-notification-prefs";

function readLocalPrefs(): NotificationPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<NotificationPreferences>;
    return {
      betWin: parsed.betWin !== false,
      marketResult: parsed.marketResult !== false,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function writeLocalPrefs(prefs: NotificationPreferences): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

function PrefToggle({
  checked,
  onChange,
  disabled,
  ariaLabel,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-primary" : "bg-muted",
      )}
    >
      <span
        className={cn(
          "pointer-events-none inline-block size-3.5 transform rounded-full bg-background shadow-xs ring-0 transition duration-200 ease-in-out",
          checked ? "translate-x-4" : "translate-x-0.5",
        )}
      />
    </button>
  );
}

export interface ProfileNotificationsCardProps {
  apiUrl?: string;
  authToken?: string | null;
  loadPreferences?: () => Promise<NotificationPreferences | null>;
  savePreferences?: (
    prefs: NotificationPreferences,
  ) => Promise<NotificationPreferences | null>;
}

export function ProfileNotificationsCard({
  apiUrl,
  authToken,
  loadPreferences,
  savePreferences,
}: ProfileNotificationsCardProps) {
  const [prefs, setPrefs] =
    React.useState<NotificationPreferences>(readLocalPrefs);
  const [savingKey, setSavingKey] = React.useState<
    keyof NotificationPreferences | null
  >(null);

  React.useEffect(() => {
    if (!loadPreferences) return;
    let active = true;
    void loadPreferences()
      .then((remote) => {
        if (!active || !remote) return;
        setPrefs(remote);
        writeLocalPrefs(remote);
        syncAndroidBridgeNotificationPrefs(remote);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [loadPreferences]);

  const handleToggle = async (
    key: keyof NotificationPreferences,
    value: boolean,
  ) => {
    const previous = prefs;
    const next: NotificationPreferences = { ...prefs, [key]: value };
    setPrefs(next);
    writeLocalPrefs(next);
    syncAndroidBridgeNotificationPrefs(next);
    if (apiUrl) {
      void syncWebFcmPreferences(apiUrl, next, authToken);
    }

    if (!savePreferences) return;
    setSavingKey(key);
    try {
      const saved = await savePreferences(next);
      if (saved) {
        setPrefs(saved);
        writeLocalPrefs(saved);
        syncAndroidBridgeNotificationPrefs(saved);
        if (apiUrl) {
          void syncWebFcmPreferences(apiUrl, saved, authToken);
        }
      }
    } catch {
      setPrefs(previous);
      writeLocalPrefs(previous);
      syncAndroidBridgeNotificationPrefs(previous);
      if (apiUrl) {
        void syncWebFcmPreferences(apiUrl, previous, authToken);
      }
    } finally {
      setSavingKey(null);
    }
  };

  const items = [
    {
      key: "betWin" as const,
      title: "Bet Win Alerts",
      icon: IconTrophy,
      iconClass: "bg-emerald-500/10 text-emerald-500",
      ariaLabel: "Toggle bet win notifications",
    },
    {
      key: "marketResult" as const,
      title: "Market Result Alerts",
      icon: IconChartBar,
      iconClass: "bg-sky-500/10 text-sky-500",
      ariaLabel: "Toggle market result notifications",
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
            <div
              key={item.key}
              className="flex w-full items-center justify-between gap-3 rounded-lg p-2.5 transition-colors hover:bg-muted/40"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-lg",
                    item.iconClass,
                  )}
                >
                  <Icon className="size-4" />
                </div>
                <h4 className="truncate text-sm font-semibold text-foreground">
                  {item.title}
                </h4>
              </div>

              <PrefToggle
                checked={prefs[item.key]}
                onChange={(val) => void handleToggle(item.key, val)}
                disabled={savingKey === item.key}
                ariaLabel={item.ariaLabel}
              />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
