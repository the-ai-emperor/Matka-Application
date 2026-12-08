import type { DbErrorGroup } from "../../../errors";

export const bonusClaimsErrors: DbErrorGroup = {
  constraints: {
    bonus_claims_bonus_auth_ref_uq: {
      code: "BONUS_ALREADY_CLAIMED",
      kind: "conflict",
    },
    bonus_claims_amount_positive_ck: {
      code: "BONUS_CLAIM_AMOUNT_INVALID",
      kind: "validation",
    },
  },
};

