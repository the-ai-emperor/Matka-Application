"use client";

import { useSearchParams } from "next/navigation";
import { settingCategories, type SettingCategory } from "@repo/settings/types";
import { AdminCategorySettingsView } from "./admin-category-settings-view";

export function AdminSettingsCategoryLoader() {
  const raw = useSearchParams().get("category")?.trim() ?? "";
  const category = settingCategories.includes(raw as SettingCategory)
    ? (raw as SettingCategory)
    : null;

  if (!category) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        Missing settings category ID.
      </div>
    );
  }

  return <AdminCategorySettingsView category={category} />;
}

