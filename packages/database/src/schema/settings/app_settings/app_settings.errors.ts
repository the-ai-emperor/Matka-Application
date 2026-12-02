import type { DbErrorGroup } from "../../../errors";

export const appSettingsErrors: DbErrorGroup = {
  constraints: {
    app_settings_global_slug_uq: {
      code: "SETTING_ALREADY_EXISTS",
      kind: "conflict",
    },
    app_settings_auth_slug_uq: {
      code: "SETTING_ALREADY_EXISTS",
      kind: "conflict",
    },
  },
};

