import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig } from "@repo/config";
import { listSettingsForAdmin } from "@repo/settings/server";
import { settingCategories, type SettingCategory } from "@repo/settings/types";
import { AdminCategorySettingsView } from "@/features/admin/settings/components/admin-category-settings-view";
import { SETTINGS_CATEGORY_MAP } from "@/features/admin/settings/components/settings-categories";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

interface AdminSettingsCategoryPageProps {
  params: Promise<{ category: string }>;
}

function parseCategory(raw: string): SettingCategory | null {
  return settingCategories.includes(raw as SettingCategory)
    ? (raw as SettingCategory)
    : null;
}

export async function generateMetadata({
  params,
}: AdminSettingsCategoryPageProps): Promise<Metadata> {
  const { category: raw } = await params;
  const category = parseCategory(raw);
  if (!category) {
    return { title: `Settings - ${siteConfig.name} Admin` };
  }
  const meta = SETTINGS_CATEGORY_MAP[category];
  return {
    title: `${meta.title} - ${siteConfig.name} Admin`,
    description: meta.description,
  };
}

export default async function AdminSettingsCategoryPage({
  params,
}: AdminSettingsCategoryPageProps) {
  const [{ category: raw }, session] = await Promise.all([
    params,
    getCurrentAuth(),
  ]);

  const category = parseCategory(raw);
  if (!category) {
    notFound();
  }

  const initialSettings =
    session?.user.userType === "admin"
      ? await listSettingsForAdmin(session.user)
      : null;

  return (
    <AdminCategorySettingsView
      category={category}
      initialSettings={initialSettings}
    />
  );
}

