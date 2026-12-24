"use client";

import * as React from "react";
import { useApiAction as useAction } from "@/lib/api-client";
import type {
  ResolvedSettingItem,
  SettingParsedValue,
} from "@repo/settings/types";
import {
  listSettingsAction,
  resetSettingAction,
  toggleSettingBookmarkAction,
  upsertSettingAction,
} from "../actions/admin-settings.actions";

export function useSettingsManager(
  initialSettings: ResolvedSettingItem[] | null = null,
) {
  const [settings, setSettings] = React.useState<ResolvedSettingItem[]>(
    initialSettings ?? [],
  );
  const [isInitialLoading, setIsInitialLoading] = React.useState(
    initialSettings === null,
  );
  const [savingSlug, setSavingSlug] = React.useState<string | null>(null);
  const [resettingSlug, setResettingSlug] = React.useState<string | null>(null);
  const [bookmarkingSlug, setBookmarkingSlug] = React.useState<string | null>(
    null,
  );

  const { executeAsync: execList, isExecuting: isRefetching } =
    useAction(listSettingsAction);
  const { executeAsync: execUpsert } = useAction(upsertSettingAction);
  const { executeAsync: execReset } = useAction(resetSettingAction);
  const { executeAsync: execBookmark } = useAction(toggleSettingBookmarkAction);

  const loadSettings = React.useCallback(async () => {
    const res = await execList({});
    if (res?.data) {
      setSettings(res.data);
    }
    setIsInitialLoading(false);
  }, [execList]);

  React.useEffect(() => {
    if (initialSettings !== null) return;
    let active = true;
    void execList({}).then((res) => {
      if (!active) return;
      if (res?.data) {
        setSettings(res.data);
      }
      setIsInitialLoading(false);
    });
    return () => {
      active = false;
    };
  }, [execList, initialSettings]);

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

  const handleToggleBookmark = async (slug: string, isBookmarked: boolean) => {
    setBookmarkingSlug(slug);
    try {
      const res = await execBookmark({ slug, isBookmarked });
      const updated = res?.data;
      if (updated) {
        setSettings((prev) =>
          prev.map((item) => (item.slug === slug ? updated : item)),
        );
      }
    } finally {
      setBookmarkingSlug(null);
    }
  };

  return {
    settings,
    isInitialLoading,
    isRefetching,
    savingSlug,
    resettingSlug,
    bookmarkingSlug,
    loadSettings,
    handleSave,
    handleReset,
    handleToggleBookmark,
  };
}

