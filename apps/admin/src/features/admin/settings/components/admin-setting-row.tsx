"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconAdjustments,
  IconBookmark,
  IconBookmarkFilled,
  IconDeviceFloppy,
  IconInfoCircle,
  IconLoader2,
  IconRotate2,
} from "@tabler/icons-react";
import {
  normalizeWithdrawalTimeWindow,
  type WithdrawalTimeWindow,
} from "@repo/settings/withdrawal-time";
import { DEFAULT_ANNOUNCEMENT_BANNER } from "@repo/settings/registry";
import type {
  AnnouncementBannerData,
  ResolvedSettingItem,
  SettingParsedValue,
} from "@repo/settings/types";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import { cn } from "@repo/ui/lib/utils";
import { AdminBannerModal } from "./admin-banner-modal";
import { SettingInfoDialog } from "./setting-info-dialog";
import { ToggleSwitch } from "./toggle-switch";

const ADMIN_SCOPE_OPTIONS = [
  { value: "user", label: "Real Users Only (Default)" },
  { value: "demo", label: "Demo Users Only" },
  { value: "both", label: "Both (Real + Demo)" },
];

export interface AdminSettingRowProps {
  item: ResolvedSettingItem;
  onSave: (slug: string, value: SettingParsedValue) => Promise<void>;
  onReset: (slug: string) => Promise<void>;
  onToggleBookmark?: (slug: string, isBookmarked: boolean) => Promise<void>;
  isSaving: boolean;
  isResetting: boolean;
  isBookmarking?: boolean;
}

export function AdminSettingRow({
  item,
  onSave,
  onReset,
  onToggleBookmark,
  isSaving,
  isResetting,
  isBookmarking = false,
}: AdminSettingRowProps) {
  const [draft, setDraft] = React.useState<SettingParsedValue | null>(null);
  const [isBannerModalOpen, setIsBannerModalOpen] = React.useState(false);
  const [isInfoOpen, setIsInfoOpen] = React.useState(false);

  const isWithdrawalTimeWindow = item.slug === "withdrawal_time_window";

  const val = draft ?? item.value;
  const isDirty = React.useMemo(() => {
    if (draft === null) return false;
    if (isWithdrawalTimeWindow) {
      return (
        JSON.stringify(normalizeWithdrawalTimeWindow(draft)) !==
        JSON.stringify(normalizeWithdrawalTimeWindow(item.value))
      );
    }
    return String(draft) !== String(item.value);
  }, [draft, isWithdrawalTimeWindow, item.value]);

  const timeWindowValue: WithdrawalTimeWindow | null = React.useMemo(() => {
    if (!isWithdrawalTimeWindow) return null;
    return normalizeWithdrawalTimeWindow(val);
  }, [isWithdrawalTimeWindow, val]);

  const isTimeWindowInvalid = Boolean(
    timeWindowValue && timeWindowValue.startTime === timeWindowValue.endTime,
  );

  const parsedJson = React.useMemo(() => {
    if (item.valueType !== "json") return null;
    try {
      return typeof val === "string"
        ? (JSON.parse(val) as Record<string, unknown>)
        : (val as Record<string, unknown>);
    } catch {
      return null;
    }
  }, [item.valueType, val]);

  const handleSave = async () => {
    if (!isDirty || isSaving || isTimeWindowInvalid) return;
    const valueToSave =
      item.valueType === "number"
        ? draft === ""
          ? 0
          : Number(val)
        : isWithdrawalTimeWindow && timeWindowValue
          ? (timeWindowValue as unknown as Record<string, unknown>)
          : val;
    await onSave(item.slug, valueToSave);
    setDraft(null);
  };

  const handleReset = async () => {
    if (isResetting) return;
    await onReset(item.slug);
    setDraft(null);
  };

  return (
    <div className="flex flex-col justify-between gap-3 p-3 transition-colors hover:bg-muted/15 sm:px-4 md:flex-row md:items-center">
      {/* 1. Setting Name & Subtle Modified Indicator */}
      <div className="flex min-w-0 items-center gap-2 md:w-5/12 lg:w-4/12">
        {item.isOverridden ? (
          <span
            className="size-1.5 shrink-0 rounded-full bg-emerald-500"
            title="Modified setting"
          />
        ) : null}
        <span className="truncate text-xs font-medium text-foreground">
          {item.label}
        </span>
      </div>

      {/* 2. Configuration Control */}
      <div className="min-w-0 flex-1 md:px-2">
        {item.valueType === "boolean" ? (
          <div className="flex items-center gap-2.5">
            <ToggleSwitch
              checked={Boolean(val)}
              onChange={(checked) => setDraft(checked)}
              activeColor="bg-emerald-500"
              ariaLabel={item.label}
            />
            <span
              className={cn(
                "text-xs select-none",
                val ? "font-medium text-emerald-500" : "text-muted-foreground",
              )}
            >
              {val ? "Enabled" : "Disabled"}
            </span>
          </div>
        ) : item.valueType === "number" ? (
          <Input
            type="number"
            value={draft !== null ? String(draft) : String(val ?? 0)}
            onChange={(e) =>
              setDraft(e.target.value === "" ? "" : Number(e.target.value))
            }
            className="h-8 max-w-[160px] bg-card font-mono text-xs"
          />
        ) : item.slug === "live_users_schedule" ? (
          <Link
            href="/settings/live_users"
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-primary/30 px-2.5 text-xs font-medium text-primary hover:bg-primary/10"
          >
            <IconAdjustments className="size-3.5" />
            <span>Open Schedule</span>
          </Link>
        ) : isWithdrawalTimeWindow && timeWindowValue ? (
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Input
                type="time"
                aria-label="Withdrawal start time"
                value={timeWindowValue.startTime}
                onChange={(e) => {
                  if (!e.target.value) return;
                  setDraft({
                    ...timeWindowValue,
                    startTime: e.target.value,
                  } as unknown as Record<string, unknown>);
                }}
                className="h-8 w-[124px] bg-card font-mono text-xs"
              />
              <span className="text-xs text-muted-foreground">to</span>
              <Input
                type="time"
                aria-label="Withdrawal end time"
                value={timeWindowValue.endTime}
                onChange={(e) => {
                  if (!e.target.value) return;
                  setDraft({
                    ...timeWindowValue,
                    endTime: e.target.value,
                  } as unknown as Record<string, unknown>);
                }}
                className="h-8 w-[124px] bg-card font-mono text-xs"
              />
            </div>
            {isTimeWindowInvalid ? (
              <p className="text-[11px] font-medium text-destructive">
                Start time and end time cannot be the same.
              </p>
            ) : null}
          </div>
        ) : item.valueType === "json" ? (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => setIsBannerModalOpen(true)}
              className="h-7 cursor-pointer gap-1.5 border-primary/30 text-xs text-primary hover:bg-primary/10"
            >
              <IconAdjustments className="size-3.5" />
              <span>Configure Banner</span>
            </Button>
            {parsedJson &&
            typeof parsedJson === "object" &&
            Boolean(parsedJson.title) ? (
              <span className="max-w-[180px] truncate text-[11px] text-muted-foreground">
                &quot;{String(parsedJson.title)}&quot;
              </span>
            ) : null}
          </div>
        ) : item.slug === "admin_user_data_scope" ? (
          <Select
            items={ADMIN_SCOPE_OPTIONS}
            value={String(val || "user")}
            onValueChange={(nextVal) => {
              if (nextVal) setDraft(nextVal);
            }}
          >
            <SelectTrigger className="h-8 w-full max-w-xs bg-card text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {ADMIN_SCOPE_OPTIONS.map((opt) => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        ) : (
          <Input
            type="text"
            value={String(val ?? "")}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Not set"
            className="h-8 max-w-sm bg-card text-xs"
          />
        )}
      </div>

      {/* 3. Actions */}
      <div className="flex shrink-0 items-center gap-1.5 md:justify-end">
        {onToggleBookmark ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            disabled={isBookmarking}
            onClick={() => void onToggleBookmark(item.slug, !item.isBookmarked)}
            title={item.isBookmarked ? "Remove bookmark" : "Bookmark setting"}
            aria-label={
              item.isBookmarked ? "Remove bookmark" : "Bookmark setting"
            }
            aria-pressed={item.isBookmarked}
            className={cn(
              "size-7 cursor-pointer transition-colors",
              item.isBookmarked
                ? "text-amber-500 hover:bg-amber-500/10 hover:text-amber-400"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {isBookmarking ? (
              <IconLoader2 className="size-3.5 animate-spin" />
            ) : item.isBookmarked ? (
              <IconBookmarkFilled className="size-3.5" />
            ) : (
              <IconBookmark className="size-3.5" />
            )}
          </Button>
        ) : null}

        <Button
          type="button"
          variant="outline"
          size="xs"
          onClick={() => setIsInfoOpen(true)}
          title="View description and current value"
          className="h-7 cursor-pointer gap-1 border-border/50 px-2.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <IconInfoCircle className="size-3.5 text-primary" />
          <span>Info</span>
        </Button>

        {item.isOverridden ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={handleReset}
            disabled={isResetting}
            title="Reset to default"
            className="h-7 cursor-pointer gap-1 px-2 text-xs text-muted-foreground hover:text-rose-400"
          >
            {isResetting ? (
              <IconLoader2 className="size-3 animate-spin" />
            ) : (
              <IconRotate2 className="size-3" />
            )}
            <span className="hidden sm:inline">Reset</span>
          </Button>
        ) : null}

        {item.valueType !== "json" || isWithdrawalTimeWindow ? (
          <Button
            type="button"
            size="xs"
            onClick={handleSave}
            disabled={!isDirty || isSaving || isTimeWindowInvalid}
            className={cn(
              "h-7 cursor-pointer gap-1.5 px-3 text-xs font-medium transition-all",
              isDirty && !isTimeWindowInvalid
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "cursor-not-allowed border border-border/30 bg-muted text-muted-foreground/40",
            )}
          >
            {isSaving ? (
              <IconLoader2 className="size-3 animate-spin" />
            ) : (
              <IconDeviceFloppy className="size-3" />
            )}
            <span>{isSaving ? "Saving..." : "Save"}</span>
          </Button>
        ) : null}
      </div>

      <SettingInfoDialog
        item={item}
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
      />

      {isBannerModalOpen ? (
        <AdminBannerModal
          isOpen={isBannerModalOpen}
          onClose={() => setIsBannerModalOpen(false)}
          initialData={
            (parsedJson as unknown as AnnouncementBannerData) ||
            DEFAULT_ANNOUNCEMENT_BANNER
          }
          onSave={async (data) => {
            await onSave(item.slug, data as unknown as Record<string, unknown>);
            setDraft(null);
          }}
          isSaving={isSaving}
        />
      ) : null}
    </div>
  );
}
