"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { IconArrowLeft, IconRefresh, IconSend } from "@tabler/icons-react";
import type {
  ResolvedSettingItem,
  SettingCategory,
} from "@repo/settings/types";
import { Button, buttonVariants } from "@repo/ui/components/ui/button";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { cn } from "@repo/ui/lib/utils";
import { useSettingsManager } from "../hooks/use-settings-manager";
import { AdminSettingRow } from "./admin-setting-row";
import { SETTINGS_CATEGORY_MAP } from "./settings-categories";

const SendCustomNotificationModal = dynamic(
  () =>
    import("./send-custom-notification-modal").then(
      (mod) => mod.SendCustomNotificationModal,
    ),
  { ssr: false },
);

const LiveUsersScheduleCard = dynamic(
  () =>
    import("./live-users-schedule-card").then(
      (mod) => mod.LiveUsersScheduleCard,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-56 w-full rounded-xl" />,
  },
);

export interface AdminCategorySettingsViewProps {
  category: SettingCategory;
  initialSettings?: ResolvedSettingItem[] | null;
}

export function AdminCategorySettingsView({
  category,
  initialSettings = null,
}: AdminCategorySettingsViewProps) {
  const {
    settings,
    isInitialLoading,
    isRefetching,
    loadError,
    savingSlug,
    resettingSlug,
    bookmarkingSlug,
    loadSettings,
    handleSave,
    handleReset,
    handleToggleBookmark,
  } = useSettingsManager(initialSettings);

  const [isCustomNotifOpen, setIsCustomNotifOpen] = React.useState(false);
  const meta = SETTINGS_CATEGORY_MAP[category];
  const categoryItems = React.useMemo(
    () =>
      settings.filter(
        (item) =>
          item.category === category && item.slug !== "live_users_schedule",
      ),
    [category, settings],
  );

  const scheduleSetting = React.useMemo(
    () => settings.find((item) => item.slug === "live_users_schedule"),
    [settings],
  );
  const defaultCountSetting = React.useMemo(
    () => settings.find((item) => item.slug === "live_online_players_count"),
    [settings],
  );
  const defaultVarianceSetting = React.useMemo(
    () => settings.find((item) => item.slug === "live_online_players_variance"),
    [settings],
  );

  const showRowsSkeleton = isInitialLoading && settings.length === 0;

  return (
    <div className="space-y-9 p-1">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/settings"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-8 shrink-0 gap-1.5 text-xs",
            )}
          >
            <IconArrowLeft className="size-3.5" />
            <span>Settings</span>
          </Link>

          <div
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-xl border",
              meta.iconContainerClass,
            )}
          >
            {meta.icon}
          </div>

          <h1 className="truncate text-base font-bold text-foreground sm:text-lg">
            {meta.title}
          </h1>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => void loadSettings(true)}
          disabled={isRefetching}
          className="h-8 shrink-0 cursor-pointer px-2 text-xs text-muted-foreground hover:text-foreground"
          title="Refresh settings"
        >
          <IconRefresh
            className={cn("size-3.5", isRefetching && "animate-spin")}
          />
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border/60 bg-card/70">
        {showRowsSkeleton ? (
          <div className="divide-y divide-border/40">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-44 rounded" />
                  <Skeleton className="h-3 w-72 max-w-full rounded" />
                </div>
                <Skeleton className="h-8 w-32 shrink-0 rounded-lg" />
              </div>
            ))}
          </div>
        ) : categoryItems.length === 0 ? (
          <div className="p-6 text-center text-xs text-muted-foreground">
            {loadError ? (
              <span className="text-destructive">{loadError}</span>
            ) : (
              "No settings found in this category."
            )}
          </div>
        ) : (
          <div className="divide-y divide-border/40">
            {categoryItems.map((item) => (
              <AdminSettingRow
                key={item.slug}
                item={item}
                onSave={handleSave}
                onReset={handleReset}
                onToggleBookmark={handleToggleBookmark}
                isSaving={savingSlug === item.slug}
                isResetting={resettingSlug === item.slug}
                isBookmarking={bookmarkingSlug === item.slug}
                extraAction={
                  item.slug === "notify_send_custom" && Boolean(item.value) ? (
                    <Button
                      type="button"
                      size="xs"
                      onClick={() => setIsCustomNotifOpen(true)}
                      className="h-7 cursor-pointer gap-1 px-2.5 text-xs font-semibold"
                    >
                      <IconSend className="size-3" />
                      <span>Send</span>
                    </Button>
                  ) : undefined
                }
              />
            ))}
          </div>
        )}
      </div>

      {category === "notifications" && isCustomNotifOpen ? (
        <SendCustomNotificationModal
          open={isCustomNotifOpen}
          onOpenChange={setIsCustomNotifOpen}
        />
      ) : null}

      {category === "live_users" && !showRowsSkeleton ? (
        <LiveUsersScheduleCard
          key={scheduleSetting?.rawValue ?? "default-live-users-schedule"}
          rawScheduleValue={scheduleSetting?.value}
          defaultCount={
            typeof defaultCountSetting?.value === "number" &&
            defaultCountSetting.value > 0
              ? defaultCountSetting.value
              : 1000
          }
          defaultVariance={
            typeof defaultVarianceSetting?.value === "number" &&
            defaultVarianceSetting.value > 0
              ? defaultVarianceSetting.value
              : 50
          }
          isSaving={savingSlug === "live_users_schedule"}
          onSaveSchedule={async (value) => {
            await handleSave("live_users_schedule", value);
          }}
        />
      ) : null}
    </div>
  );
}
