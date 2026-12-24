import "server-only";

export {
  getAuthWhatsAppSupportUrl,
  getLiveUsersConfig,
  getLiveUsersPrediction,
  getPublicSettings,
  getSupportSettings,
  getUserNotificationPreferences,
  listSettingsForAdmin,
  updateUserNotificationPreferences,
  upsertSettingByAdmin,
  resetSettingByAdmin,
  toggleSettingBookmarkByAdmin,
} from "./settings-service";
export type { UserNotificationPreferences } from "./settings-service";
