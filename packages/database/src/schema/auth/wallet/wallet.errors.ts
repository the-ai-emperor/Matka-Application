import type { DbErrorGroup } from "../../../errors";

export const walletErrors: DbErrorGroup = {
  constraints: {
    wallet_auth_id_uq: {
      code: "WALLET_ALREADY_EXISTS",
      kind: "conflict",
    },
    wallet_balance_non_negative_ck: {
      code: "INSUFFICIENT_BALANCE",
      kind: "validation",
    },
    wallet_auth_id_auth_id_fkey: {
      code: "USER_NOT_FOUND",
      kind: "validation",
    },
  },
};

