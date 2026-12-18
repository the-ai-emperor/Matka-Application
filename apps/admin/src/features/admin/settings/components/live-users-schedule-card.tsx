"use client";

import * as React from "react";
import {
  IconAlertCircle,
  IconClock,
  IconCopy,
  IconDeviceFloppy,
  IconLoader2,
  IconPencil,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import {
  formatMinutes12h,
  LIVE_USERS_MINUTES_PER_DAY,
  LIVE_USERS_STEP_MINUTES,
  LIVE_USERS_WEEKDAY_META,
  LIVE_USERS_WEEKDAYS,
  liveUsersScheduleSchema,
  normalizeLiveUsersSchedule,
  type LiveUsersScheduleConfig,
  type LiveUsersSlot,
  type LiveUsersWeekday,
} from "@repo/settings/live-users";
import type { SettingParsedValue } from "@repo/settings/types";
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

const START_OPTIONS = Array.from(
  { length: LIVE_USERS_MINUTES_PER_DAY / LIVE_USERS_STEP_MINUTES },
  (_, idx) => {
    const minutes = idx * LIVE_USERS_STEP_MINUTES;
    return {
      value: String(minutes),
      label: formatMinutes12h(minutes),
      minutes,
    };
  },
);

const END_OPTIONS = Array.from(
  { length: LIVE_USERS_MINUTES_PER_DAY / LIVE_USERS_STEP_MINUTES },
  (_, idx) => {
    const minutes = (idx + 1) * LIVE_USERS_STEP_MINUTES;
    return {
      value: String(minutes),
      label: formatMinutes12h(minutes),
      minutes,
    };
  },
);

function getIstWeekdayAt(nowMs: number): LiveUsersWeekday {
  const istDate = new Date(nowMs + 330 * 60 * 1000);
  const map: LiveUsersWeekday[] = [
    "sun",
    "mon",
    "tue",
    "wed",
    "thu",
    "fri",
    "sat",
  ];
  return map[istDate.getUTCDay()] ?? "mon";
}

function formatDurationLabel(minutes: number): string {
  if (minutes === LIVE_USERS_MINUTES_PER_DAY) return "Full Day (24h)";
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export interface LiveUsersScheduleCardProps {
  rawScheduleValue: SettingParsedValue | undefined;
  defaultCount: number;
  defaultVariance: number;
  isSaving: boolean;
  onSaveSchedule: (value: SettingParsedValue) => Promise<void>;
}

export function LiveUsersScheduleCard({
  rawScheduleValue,
  defaultCount,
  defaultVariance,
  isSaving,
  onSaveSchedule,
}: LiveUsersScheduleCardProps) {
  const savedSchedule = React.useMemo(
    () => normalizeLiveUsersSchedule(rawScheduleValue),
    [rawScheduleValue],
  );

  const [schedule, setSchedule] =
    React.useState<LiveUsersScheduleConfig>(savedSchedule);
  const [selectedDay, setSelectedDay] = React.useState<LiveUsersWeekday>(() =>
    getIstWeekdayAt(Date.now()),
  );
  const [editingSlotId, setEditingSlotId] = React.useState<string | null>(null);
  const [startMinutes, setStartMinutes] = React.useState<number>(17 * 60);
  const [endMinutes, setEndMinutes] = React.useState<number>(18 * 60 + 30);
  const [targetCount, setTargetCount] = React.useState<string>("2000");
  const [slotVariance, setSlotVariance] = React.useState<string>("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [savedFlag, setSavedFlag] = React.useState(false);

  const lastSavedJson = React.useMemo(
    () => JSON.stringify(savedSchedule),
    [savedSchedule],
  );
  const currentJson = React.useMemo(() => JSON.stringify(schedule), [schedule]);
  const isDirty = currentJson !== lastSavedJson;

  const daySlots = schedule.days[selectedDay];

  const validEndOptions = React.useMemo(
    () => END_OPTIONS.filter((opt) => opt.minutes > startMinutes),
    [startMinutes],
  );

  const resetForm = () => {
    setEditingSlotId(null);
    setStartMinutes(17 * 60);
    setEndMinutes(18 * 60 + 30);
    setTargetCount("2000");
    setSlotVariance("");
    setErrorMsg(null);
  };

  const handleStartChange = (nextStartStr: string | null) => {
    if (!nextStartStr) return;
    const nextStart = Number(nextStartStr);
    if (!Number.isFinite(nextStart)) return;
    setStartMinutes(nextStart);
    if (endMinutes <= nextStart) {
      setEndMinutes(
        Math.min(
          LIVE_USERS_MINUTES_PER_DAY,
          nextStart + LIVE_USERS_STEP_MINUTES,
        ),
      );
    }
    setErrorMsg(null);
  };

  const handleDurationPreset = (minutes: number) => {
    if (minutes === LIVE_USERS_MINUTES_PER_DAY) {
      setStartMinutes(0);
      setEndMinutes(LIVE_USERS_MINUTES_PER_DAY);
      setErrorMsg(null);
      return;
    }
    const nextEnd = Math.min(
      LIVE_USERS_MINUTES_PER_DAY,
      startMinutes + minutes,
    );
    setEndMinutes(nextEnd);
    setErrorMsg(null);
  };

  const handleAddOrUpdateSlot = () => {
    setErrorMsg(null);
    setSavedFlag(false);

    const parsedTarget = Number(targetCount);
    if (!Number.isInteger(parsedTarget) || parsedTarget < 1) {
      setErrorMsg("Enter a valid whole number (>= 1) for target live users.");
      return;
    }

    const trimmedVar = slotVariance.trim();
    const parsedVariance = trimmedVar ? Number(trimmedVar) : undefined;
    if (
      parsedVariance !== undefined &&
      (!Number.isInteger(parsedVariance) || parsedVariance < 1)
    ) {
      setErrorMsg("Fluctuation override must be a whole number (>= 1).");
      return;
    }

    if (endMinutes - startMinutes < LIVE_USERS_STEP_MINUTES) {
      setErrorMsg("Slot duration must be at least 30 minutes.");
      return;
    }

    const candidate: LiveUsersSlot = {
      id:
        editingSlotId ??
        `${selectedDay}-${startMinutes}-${endMinutes}-${Date.now().toString(36)}`,
      startMinutes,
      endMinutes,
      targetCount: parsedTarget,
      ...(parsedVariance !== undefined ? { variance: parsedVariance } : {}),
    };

    const nextDaySlots = [
      ...daySlots.filter((slot) => slot.id !== candidate.id),
      candidate,
    ].sort((a, b) => a.startMinutes - b.startMinutes);

    const nextConfig: LiveUsersScheduleConfig = {
      days: {
        ...schedule.days,
        [selectedDay]: nextDaySlots,
      },
    };

    const validation = liveUsersScheduleSchema.safeParse(nextConfig);
    if (!validation.success) {
      setErrorMsg(
        validation.error.issues[0]?.message || "Slots cannot overlap.",
      );
      return;
    }

    setSchedule(validation.data);
    resetForm();
  };

  const handleEditSlot = (slot: LiveUsersSlot) => {
    setEditingSlotId(slot.id);
    setStartMinutes(slot.startMinutes);
    setEndMinutes(slot.endMinutes);
    setTargetCount(String(slot.targetCount));
    setSlotVariance(slot.variance !== undefined ? String(slot.variance) : "");
    setErrorMsg(null);
  };

  const handleRemoveSlot = (slotId: string) => {
    setErrorMsg(null);
    setSavedFlag(false);
    setSchedule((prev) => ({
      days: {
        ...prev.days,
        [selectedDay]: prev.days[selectedDay].filter((s) => s.id !== slotId),
      },
    }));
    if (editingSlotId === slotId) {
      resetForm();
    }
  };

  const handleCopyDayTo = (targets: LiveUsersWeekday[]) => {
    setErrorMsg(null);
    setSavedFlag(false);
    setSchedule((prev) => {
      const nextDays = { ...prev.days };
      const source = prev.days[selectedDay];
      for (const targetDay of targets) {
        if (targetDay === selectedDay) continue;
        nextDays[targetDay] = source.map((slot, idx) => ({
          ...slot,
          id: `${targetDay}-${slot.startMinutes}-${slot.endMinutes}-${idx}`,
        }));
      }
      return { days: nextDays };
    });
  };

  const handleSave = async () => {
    setErrorMsg(null);
    const validation = liveUsersScheduleSchema.safeParse(schedule);
    if (!validation.success) {
      setErrorMsg(
        validation.error.issues[0]?.message ||
          "Invalid schedule configuration.",
      );
      return;
    }

    try {
      await onSaveSchedule(
        validation.data as unknown as Record<string, unknown>,
      );
      setSavedFlag(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save schedule.",
      );
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-border/60 bg-card/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 pb-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <IconClock className="size-4 text-cyan-500" />
            <h2 className="text-sm font-semibold text-foreground">
              Day-Wise Time Interval Schedule
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={!isDirty || isSaving}
            className="h-8 cursor-pointer gap-1.5 px-3 text-xs font-semibold"
          >
            {isSaving ? (
              <IconLoader2 className="size-3.5 animate-spin" />
            ) : (
              <IconDeviceFloppy className="size-3.5" />
            )}
            <span>{isSaving ? "Saving..." : "Save Schedule"}</span>
          </Button>
        </div>
      </div>

      {/* Weekday Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {LIVE_USERS_WEEKDAYS.map((day) => {
          const count = schedule.days[day].length;
          const active = selectedDay === day;
          return (
            <Button
              key={day}
              type="button"
              variant={active ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setSelectedDay(day);
                resetForm();
              }}
              className="h-8 cursor-pointer gap-1.5 px-3 text-xs"
            >
              <span>{LIVE_USERS_WEEKDAY_META[day].short}</span>
              {count > 0 ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none font-bold",
                    active
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {count}
                </span>
              ) : null}
            </Button>
          );
        })}
      </div>

      {/* Add / Edit Time Slot */}
      <div className="space-y-3 rounded-xl border border-border/50 bg-background/50 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-foreground">
            {editingSlotId
              ? `Edit Slot (${LIVE_USERS_WEEKDAY_META[selectedDay].label})`
              : `Add Slot (${LIVE_USERS_WEEKDAY_META[selectedDay].label})`}
          </span>

          <div className="flex flex-wrap items-center gap-1">
            {[
              { label: "30m", mins: 30 },
              { label: "1h", mins: 60 },
              { label: "2h", mins: 120 },
              { label: "Full Day", mins: LIVE_USERS_MINUTES_PER_DAY },
            ].map((preset) => (
              <Button
                key={preset.label}
                type="button"
                variant="outline"
                size="xs"
                onClick={() => handleDurationPreset(preset.mins)}
                className="h-6 px-2 text-[11px]"
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="truncate text-[11px] leading-none font-medium text-muted-foreground">
              From Time
            </span>
            <Select
              items={START_OPTIONS}
              value={String(startMinutes)}
              onValueChange={handleStartChange}
            >
              <SelectTrigger
                size="sm"
                className="w-full bg-card text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {START_OPTIONS.map((opt) => (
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
          </label>

          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="truncate text-[11px] leading-none font-medium text-muted-foreground">
              To Time
            </span>
            <Select
              items={validEndOptions}
              value={String(endMinutes)}
              onValueChange={(val) => {
                if (val) {
                  setEndMinutes(Number(val));
                  setErrorMsg(null);
                }
              }}
            >
              <SelectTrigger
                size="sm"
                className="w-full bg-card text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {validEndOptions.map((opt) => (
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
          </label>

          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="truncate text-[11px] leading-none font-medium text-muted-foreground">
              Target Live Users
            </span>
            <Input
              type="number"
              min={1}
              value={targetCount}
              onChange={(e) => setTargetCount(e.target.value)}
              className="h-8 bg-card font-mono text-xs"
            />
          </label>

          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="truncate text-[11px] leading-none font-medium text-muted-foreground">
              Fluctuation ± (Optional)
            </span>
            <Input
              type="number"
              min={1}
              placeholder={`Default (±${defaultVariance})`}
              value={slotVariance}
              onChange={(e) => setSlotVariance(e.target.value)}
              className="h-8 bg-card font-mono text-xs"
            />
          </label>

          <div className="flex items-center gap-1.5 sm:col-span-2 lg:col-span-1">
            <Button
              type="button"
              size="sm"
              onClick={handleAddOrUpdateSlot}
              className="h-8 flex-1 cursor-pointer gap-1.5 text-xs font-semibold"
            >
              <IconPlus className="size-3.5" />
              <span>{editingSlotId ? "Update Slot" : "Add Slot"}</span>
            </Button>
            {editingSlotId ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetForm}
                className="h-8 text-xs"
              >
                Cancel
              </Button>
            ) : null}
          </div>
        </div>

        {errorMsg ? (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            <IconAlertCircle className="size-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        ) : null}

        {savedFlag && !isDirty ? (
          <p className="text-xs font-medium text-emerald-500">
            Schedule saved. New 1-hour prediction windows apply cleanly without
            extra client API polling.
          </p>
        ) : null}
      </div>

      {/* Configured Slots for Selected Day */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-muted-foreground">
            {LIVE_USERS_WEEKDAY_META[selectedDay].label} Slots (
            {daySlots.length})
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() =>
                handleCopyDayTo(["mon", "tue", "wed", "thu", "fri"])
              }
              className="h-7 gap-1 text-[11px]"
            >
              <IconCopy className="size-3" />
              <span>Copy to Weekdays</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => handleCopyDayTo(["sat", "sun"])}
              className="h-7 gap-1 text-[11px]"
            >
              <IconCopy className="size-3" />
              <span>Copy to Weekends</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => handleCopyDayTo([...LIVE_USERS_WEEKDAYS])}
              className="h-7 gap-1 text-[11px]"
            >
              <IconCopy className="size-3" />
              <span>Copy to All Days</span>
            </Button>
          </div>
        </div>

        {daySlots.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border/60 p-5 text-center text-xs text-muted-foreground">
            No intervals configured.
          </div>
        ) : (
          <div className="divide-y divide-border/40 overflow-hidden rounded-lg border border-border/50 bg-background/40">
            {daySlots.map((slot) => (
              <div
                key={slot.id}
                className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono font-semibold text-foreground">
                    {formatMinutes12h(slot.startMinutes)} –{" "}
                    {formatMinutes12h(slot.endMinutes)}
                  </span>
                  <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {formatDurationLabel(slot.endMinutes - slot.startMinutes)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="font-mono text-xs">
                    <span className="font-bold text-emerald-500">
                      {slot.targetCount.toLocaleString("en-IN")}
                    </span>
                    <span className="ml-1 text-muted-foreground">
                      ± {slot.variance ?? defaultVariance}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label="Edit slot"
                      onClick={() => handleEditSlot(slot)}
                      className="size-7 text-muted-foreground hover:text-foreground"
                    >
                      <IconPencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label="Delete slot"
                      onClick={() => handleRemoveSlot(slot.id)}
                      className="size-7 text-muted-foreground hover:text-destructive"
                    >
                      <IconTrash className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
