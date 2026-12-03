import type { DbErrorGroup } from "../../../errors";

export const transactionsErrors: DbErrorGroup = {
  constraints: {
    transactions_amount_positive_ck: {
      code: "VALIDATION",
      kind: "validation",
    },
  },
  raisedCodes: {
    account_inactive_locked: {
      code: "ACCOUNT_LOCKED",
      kind: "forbidden",
    },
    insufficient_withdrawable_balance: {
      code: "INSUFFICIENT_WITHDRAWABLE",
      kind: "validation",
    },
  },
};

