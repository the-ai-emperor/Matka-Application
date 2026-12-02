import type { DbErrorGroup } from "../../../errors";

export const referralsErrors: DbErrorGroup = {
  constraints: {
    referrals_referred_auth_id_uq: {
      code: "ALREADY_REFERRED",
      kind: "conflict",
    },
    referrals_no_self_referral_ck: {
      code: "SELF_REFERRAL_NOT_ALLOWED",
      kind: "validation",
    },
  },
};

