import type { DbErrorGroup } from "../../../errors";

export const bonusesErrors: DbErrorGroup = {
  constraints: {
    bonuses_bonus_amount_non_neg_ck: {
      code: "BONUS_AMOUNT_INVALID",
      kind: "validation",
    },
    bonuses_min_trigger_non_neg_ck: {
      code: "BONUS_MIN_TRIGGER_INVALID",
      kind: "validation",
    },
    bonuses_claim_limit_positive_ck: {
      code: "BONUS_CLAIM_LIMIT_INVALID",
      kind: "validation",
    },
  },
};

