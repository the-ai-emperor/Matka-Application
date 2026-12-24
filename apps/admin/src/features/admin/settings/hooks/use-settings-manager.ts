"use client";

import * as React from "react";
import {
  adminApiRequest,
  getCachedAdminApiResponse,
  toAdminActionOutcome,
  useApiAction as useAction,
} from "@/lib/api-client";
import type {
  ResolvedSettingItem,
  SettingParsedValue,
} from "@repo/settings/types";
import {
  resetSettingAction,
  toggleSettingBookmarkAction,
  upsertSettingAction,
} from "../actions/admin-settings.actions";

export function useSettingsManager(
  initialSettings: ResolvedSettingItem[] | null = null,
) {
  const [settings, setSettings] = React.useState<ResolvedSettingItem[]>(() => {
    if (initialSettings !== null) return initialSettings;
    return (
      getCachedAdminApiResponse<ResolvedSettingItem[]>(
        "/api/v1/admin/settings/list",
        {},
      ) ?? []
    );
  });
  const [isInitialLoading, setIsInitialLoading] = React.useState(() => {
    if (initialSettings !== null) return false;
    return (
      getCachedAdminApiResponse<ResolvedSettingItem[]>(
        "/api/v1/admin/settings/list",
        {},
      ) === undefined
    );
  });
  const [isRefetching, setIsRefetching] = React.useState(false);
  const [savingSlug, setSavingSlug] = React.useState<string | null>(null);
  const [resettingSlug, setResettingSlug] = React.useState<string | null>(null);
  const [bookmarkingSlug, setBookmarkingSlug] = React.useState<string | null>(
    null,
  );
  const [loadError, setLoadError] = React.useState<string | null>(null);

  const { executeAsync: execUpsert } = useAction(upsertSettingAction);
  const { executeAsync: execReset } = useAction(resetSettingAction);
  const { executeAsync: execBookmark } = useAction(toggleSettingBookmarkAction);

  const loadSettings = React.useCallback(async (force = true) => {
    setIsRefetching(true);
    setLoadError(null);
    try {
      const res = await toAdminActionOutcome(() =>
        adminApiRequest<ResolvedSettingItem[]>("/api/v1/admin/settings/list", {
          method: "POST",
          body: {},
          skipCache: force,
        }),
      );
      if (res.data) {
        setSettings(res.data);
      } else if (res.serverError?.message) {
        setLoadError(res.serverError.message);
      }
    } finally {
      setIsRefetching(false);
      setIsInitialLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (initialSettings !== null) return;
    let active = true;
    const cached = getCachedAdminApiResponse<ResolvedSettingItem[]>(
      "/api/v1/admin/settings/list",
      {},
    );
    if (cached !== undefined) {
      return;
    }

    void adminApiRequest<ResolvedSettingItem[]>("/api/v1/admin/settings/list", {
      method: "POST",
      body: {},
    })
      .then((data) => {
        if (!active) return;
        setSettings(data);
        setLoadError(null);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof Error ? err.message : "Failed to load settings.",
        );
      })
      .finally(() => {
        if (!active) return;
        setIsInitialLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialSettings]);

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
    loadError,
    savingSlug,
    resettingSlug,
    bookmarkingSlug,
    loadSettings,
    handleSave,
    handleReset,
    handleToggleBookmark,
  };
}

