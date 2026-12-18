import "server-only";

export {
  getAuthWhatsAppSupportUrl,
  getPublicSettings,
  getSupportSettings,
  listSettingsForAdmin,
  upsertSettingByAdmin,
  resetSettingByAdmin,
  toggleSettingBookmarkByAdmin,
} from "./settings-service";
