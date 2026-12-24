"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconBookmarkFilled,
  IconRefresh,
  IconSearch,
  IconX,
} from "@tabler/icons-react";
import type { ResolvedSettingItem } from "@repo/settings/types";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { cn } from "@repo/ui/lib/utils";
import { useSettingsManager } from "../hooks/use-settings-manager";
import { AdminSettingRow } from "./admin-setting-row";
import { SETTINGS_CATEGORIES } from "./settings-categories";

function SettingRowsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="divide-y divide-border/40">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
        >
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-4 w-40 rounded" />
            <Skeleton className="h-3 w-64 max-w-full rounded" />
          </div>
          <Skeleton className="h-8 w-28 shrink-0 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export interface AdminSettingsViewProps {
  initialSettings?: ResolvedSettingItem[] | null;
}

export function AdminSettingsView({
  initialSettings = null,
}: AdminSettingsViewProps) {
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

  const [search, setSearch] = React.useState("");
  const query = search.trim().toLowerCase();

  const matchingSettings = React.useMemo(() => {
    if (!query) return [];
    return settings.filter(
      (item) =>
        item.label.toLowerCase().includes(query) ||
        item.slug.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query),
    );
  }, [query, settings]);

  const bookmarkedSettings = React.useMemo(
    () => settings.filter((item) => item.isBookmarked),
    [settings],
  );

  const showRowsSkeleton = isInitialLoading && settings.length === 0;

  return (
    <div className="space-y-4 p-1">
      <div className="flex items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            aria-label="Search settings"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 bg-card pr-8 pl-8 text-xs"
          />
          {search ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch("")}
              className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <IconX className="size-3.5" />
            </button>
          ) : null}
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

      {query ? (
        <div className="overflow-hidden rounded-xl border border-border/60 bg-card/70">
          {showRowsSkeleton ? (
            <SettingRowsSkeleton count={4} />
          ) : matchingSettings.length === 0 ? (
            <div className="p-6 text-center text-xs text-muted-foreground">
              {loadError ? loadError : "No matching settings found."}
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {matchingSettings.map((item) => (
                <AdminSettingRow
                  key={item.slug}
                  item={item}
                  onSave={handleSave}
                  onReset={handleReset}
                  onToggleBookmark={handleToggleBookmark}
                  isSaving={savingSlug === item.slug}
                  isResetting={resettingSlug === item.slug}
                  isBookmarking={bookmarkingSlug === item.slug}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2.5">
            {SETTINGS_CATEGORIES.map((category) => (
              <Link
                key={category.key}
                href={`/settings/detail?category=${category.key}`}
                className="inline-flex items-center gap-2.5 rounded-xl border border-border/60 bg-card/70 px-3.5 py-2.5 shadow-2xs transition-all hover:border-primary/40 hover:bg-card"
              >
                <div
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-lg border",
                    category.iconContainerClass,
                  )}
                >
                  {category.icon}
                </div>
                <span className="text-sm font-semibold whitespace-nowrap text-foreground">
                  {category.title}
                </span>
              </Link>
            ))}
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex items-center gap-2 px-1">
              <IconBookmarkFilled className="size-4 text-amber-500" />
              <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Bookmarked Settings
              </h2>
            </div>

            <div className="overflow-hidden rounded-xl border border-border/60 bg-card/70">
              {showRowsSkeleton ? (
                <SettingRowsSkeleton count={3} />
              ) : bookmarkedSettings.length === 0 ? (
                <div className="p-5 text-center text-xs text-muted-foreground">
                  {loadError ? (
                    <span className="text-destructive">{loadError}</span>
                  ) : (
                    "No bookmarked settings yet."
                  )}
                </div>
              ) : (
                <div className="divide-y divide-border/40">
                  {bookmarkedSettings.map((item) => (
                    <AdminSettingRow
                      key={item.slug}
                      item={item}
                      onSave={handleSave}
                      onReset={handleReset}
                      onToggleBookmark={handleToggleBookmark}
                      isSaving={savingSlug === item.slug}
                      isResetting={resettingSlug === item.slug}
                      isBookmarking={bookmarkingSlug === item.slug}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
