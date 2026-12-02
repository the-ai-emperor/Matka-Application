import type { DbErrorGroup } from "../../../errors";

export const userReferralCodesErrors: DbErrorGroup = {
  constraints: {
    user_referral_codes_code_uq: {
      code: "REFERRAL_CODE_ALREADY_EXISTS",
      kind: "conflict",
    },
  },
};

