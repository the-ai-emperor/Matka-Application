"use client";

import * as React from "react";
import { useAction } from "next-safe-action/hooks";
import {
  IconAdjustments,
  IconArrowsMaximize,
  IconArrowsMinimize,
  IconCoins,
  IconDice5,
  IconHeadset,
  IconRefresh,
  IconSearch,
  IconSettings,
} from "@tabler/icons-react";
import type {
  ResolvedSettingItem,
  SettingParsedValue,
} from "@repo/settings/types";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import {
  listSettingsAction,
  resetSettingAction,
  upsertSettingAction,
} from "../actions/admin-settings.actions";
import { AdminCategoryAccordion } from "./admin-category-accordion";

const CATEGORY_ORDER: string[] = ["finance", "betting", "general", "support"];

const CATEGORY_META: Record<string, { title: string; icon: React.ReactNode }> =
  {
    finance: {
      title: "Finance & Limits",
      icon: <IconCoins className="size-4 text-emerald-400" />,
    },
    betting: {
      title: "Betting Settings",
      icon: <IconDice5 className="size-4 text-amber-400" />,
    },
    general: {
      title: "General & App Control",
      icon: <IconSettings className="size-4 text-blue-400" />,
    },
    support: {
      title: "Helpline & Support",
      icon: <IconHeadset className="size-4 text-purple-400" />,
    },
  };

function SettingsPageSkeleton() {
  return (
    <div className="w-full space-y-4 p-4">
      <div className="flex items-center justify-between border-b border-border/50 pb-2">
        <div className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-lg" />
          <Skeleton className="h-5 w-36 rounded" />
        </div>
        <Skeleton className="h-8 w-20 rounded-lg" />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="space-y-2 rounded-xl border border-border/60 bg-card/60 p-3.5"
          >
            <Skeleton className="h-3.5 w-20 rounded" />
            <Skeleton className="h-7 w-24 rounded" />
          </div>
        ))}
      </div>

      <div className="space-y-3 rounded-xl border border-border/60 bg-card/60 p-4">
        <Skeleton className="h-5 w-48 rounded" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between border-b border-border/30 py-2.5 last:border-0"
          >
            <Skeleton className="h-4 w-40 rounded" />
            <Skeleton className="h-4 w-24 rounded" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export interface AdminSettingsViewProps {
  initialSettings?: ResolvedSettingItem[] | null;
}

export function AdminSettingsView({
  initialSettings = null,
}: AdminSettingsViewProps) {
  const [settings, setSettings] = React.useState<ResolvedSettingItem[]>(
    initialSettings ?? [],
  );
  const [isInitialLoading, setIsInitialLoading] = React.useState(
    initialSettings === null,
  );

  const { executeAsync: execList, isExecuting: isRefetching } =
    useAction(listSettingsAction);
  const { executeAsync: execUpsert } = useAction(upsertSettingAction);
  const { executeAsync: execReset } = useAction(resetSettingAction);

  const [search, setSearch] = React.useState("");
  const [openCategories, setOpenCategories] = React.useState<
    Record<string, boolean>
  >({
    finance: true,
    betting: true,
    general: true,
    support: true,
  });

  const [savingSlug, setSavingSlug] = React.useState<string | null>(null);
  const [resettingSlug, setResettingSlug] = React.useState<string | null>(null);

  const loadSettings = React.useCallback(async () => {
    const res = await execList({});
    if (res?.data) {
      setSettings(res.data);
    }
    setIsInitialLoading(false);
  }, [execList]);

  React.useEffect(() => {
    if (initialSettings === null) {
      void loadSettings();
    }
  }, [initialSettings, loadSettings]);

  const handleSave = async (slug: string, value: SettingParsedValue) => {
    setSavingSlug(slug);
    try {
      const res = await execUpsert({ slug, value });
      const updated = res?.data;
      if (updated) {
        setSettings((prev) =>
          prev.map((item) => (item.slug === slug ? updated : item)),
        );
      }
    } finally {
      setSavingSlug(null);
    }
  };

  const handleReset = async (slug: string) => {
    setResettingSlug(slug);
    try {
      const res = await execReset({ slug });
      const resetItem = res?.data;
      if (resetItem) {
        setSettings((prev) =>
          prev.map((item) => (item.slug === slug ? resetItem : item)),
        );
      }
    } finally {
      setResettingSlug(null);
    }
  };

  const toggleCategory = (categoryKey: string) => {
    setOpenCategories((prev) => ({
      ...prev,
      [categoryKey]: !prev[categoryKey],
    }));
  };

  const areAllExpanded = React.useMemo(() => {
    return Object.values(openCategories).every(Boolean);
  }, [openCategories]);

  const toggleExpandAll = () => {
    const nextState = !areAllExpanded;
    const nextCategories: Record<string, boolean> = {};
    for (const cat of CATEGORY_ORDER) {
      nextCategories[cat] = nextState;
    }
    setOpenCategories(nextCategories);
  };

  const groupedSettings = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    const map: Record<string, ResolvedSettingItem[]> = {};

    for (const cat of CATEGORY_ORDER) {
      map[cat] = [];
    }

    settings.forEach((item) => {
      if (q) {
        const matchLabel = item.label.toLowerCase().includes(q);
        const matchSlug = item.slug.toLowerCase().includes(q);
        const matchDesc = item.description.toLowerCase().includes(q);
        if (!matchLabel && !matchSlug && !matchDesc) return;
      }

      const cat = item.category || "general";
      if (!map[cat]) map[cat] = [];
      map[cat].push(item);
    });

    return map;
  }, [settings, search]);

  const allCategoryKeys = React.useMemo(() => {
    const customKeys = Object.keys(groupedSettings).filter(
      (k) => !CATEGORY_ORDER.includes(k),
    );
    return [...CATEGORY_ORDER, ...customKeys];
  }, [groupedSettings]);

  if (isInitialLoading && settings.length === 0) {
    return <SettingsPageSkeleton />;
  }

  return (
    <div className="space-y-3 p-1">
      {/* Top Controls: Clean Search & Expand/Shrink */}
      <div className="flex items-center justify-between gap-3 pb-1">
        <div className="relative w-full max-w-xs">
          <IconSearch className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 bg-card pl-8 text-xs"
          />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggleExpandAll}
            className="h-8 cursor-pointer gap-1.5 text-xs"
          >
            {areAllExpanded ? (
              <>
                <IconArrowsMinimize className="size-3.5" />
                <span>Shrink All</span>
              </>
            ) : (
              <>
                <IconArrowsMaximize className="size-3.5" />
                <span>Expand All</span>
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void loadSettings()}
            disabled={isRefetching}
            className="h-8 cursor-pointer px-2 text-xs text-muted-foreground hover:text-foreground"
            title="Refresh settings"
          >
            <IconRefresh
              className={`size-3.5 ${isRefetching ? "animate-spin" : ""}`}
            />
          </Button>
        </div>
      </div>

      {/* Category Accordions */}
      <div className="space-y-2.5">
        {allCategoryKeys.map((catKey) => {
          const items = groupedSettings[catKey] || [];
          if (items.length === 0 && search) return null;
          const meta = CATEGORY_META[catKey] || {
            title: catKey.charAt(0).toUpperCase() + catKey.slice(1),
            icon: <IconAdjustments className="size-4 text-primary" />,
          };

          return (
            <AdminCategoryAccordion
              key={catKey}
              categoryKey={catKey}
              title={meta.title}
              icon={meta.icon}
              items={items}
              isOpen={Boolean(openCategories[catKey])}
              onToggle={() => toggleCategory(catKey)}
              onSave={handleSave}
              onReset={handleReset}
              savingSlug={savingSlug}
              resettingSlug={resettingSlug}
            />
          );
        })}
      </div>
    </div>
  );
}
