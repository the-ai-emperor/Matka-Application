import {
  settingCategories,
  settingValueTypes,
} from "@repo/database/schema/settings/app_settings/app_settings.zod";

export { settingCategories, settingValueTypes };

export type SettingValueType = (typeof settingValueTypes)[number];
export type SettingCategory = (typeof settingCategories)[number];

export type AnnouncementBannerData = {
  title: string;
  description: string;
  action_link: string;
  action_label: string;
  is_active: boolean;
};

export type SettingParsedValue =
  string | number | boolean | Record<string, unknown> | AnnouncementBannerData;

export interface ResolvedSettingItem {
  slug: string;
  label: string;
  description: string;
  useCase?: string;
  value: SettingParsedValue;
  rawValue: string;
  valueType: SettingValueType;
  category: SettingCategory;
  isPublic: boolean;
  isBookmarked: boolean;
  isOverridden: boolean;
  recordId?: string;
  authId?: string | null;
  updatedAt?: string;
}

export interface UpsertSettingInput {
  slug: string;
  value: SettingParsedValue;
  authId?: string | null;
}

export interface ResetSettingInput {
  slug: string;
  authId?: string | null;
}

export interface ToggleSettingBookmarkInput {
  slug: string;
  isBookmarked: boolean;
  authId?: string | null;
}

export interface ListSettingsInput {
  authId?: string | null;
}
