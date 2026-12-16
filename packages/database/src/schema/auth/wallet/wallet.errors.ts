import type { DbErrorGroup } from "../../../errors";

export const walletErrors: DbErrorGroup = {
  constraints: {
    wallet_auth_id_uq: {
      code: "WALLET_ALREADY_EXISTS",
      kind: "conflict",
    },
    wallet_deposit_non_negative_ck: {
      code: "INVALID_WALLET_TOTAL",
      kind: "validation",
    },
    wallet_withdrawal_non_negative_ck: {
      code: "INVALID_WALLET_TOTAL",
      kind: "validation",
    },
    wallet_bet_non_negative_ck: {
      code: "INVALID_WALLET_TOTAL",
      kind: "validation",
    },
    wallet_bet_win_non_negative_ck: {
      code: "INVALID_WALLET_TOTAL",
      kind: "validation",
    },
    wallet_bet_refund_non_negative_ck: {
      code: "INVALID_WALLET_TOTAL",
      kind: "validation",
    },
    wallet_settlement_add_non_negative_ck: {
      code: "INVALID_WALLET_TOTAL",
      kind: "validation",
    },
    wallet_settlement_subtract_non_negative_ck: {
      code: "INVALID_WALLET_TOTAL",
      kind: "validation",
    },
    wallet_bonus_non_negative_ck: {
      code: "INVALID_WALLET_TOTAL",
      kind: "validation",
    },
    wallet_locked_balance_non_negative_ck: {
      code: "INVALID_WALLET_TOTAL",
      kind: "validation",
    },
    wallet_auth_id_auth_id_fkey: {
      code: "USER_NOT_FOUND",
      kind: "validation",
    },
  },
};
