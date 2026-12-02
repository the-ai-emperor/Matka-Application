import type { DbErrorGroup } from "../../../errors";

export const authOtpsErrors: DbErrorGroup = {
  constraints: {
    auth_otps_phone_ck: {
      code: "INVALID_PHONE",
      kind: "validation",
    },
  },
};
