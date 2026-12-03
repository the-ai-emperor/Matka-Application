import type { DbErrorGroup } from "../../../errors";

export const marketBetsErrors: DbErrorGroup = {
  constraints: {
    market_bets_amount_positive_ck: {
      code: "BET_AMOUNT_INVALID",
      kind: "validation",
    },
    market_bets_win_amount_non_negative_ck: {
      code: "WIN_AMOUNT_INVALID",
      kind: "validation",
    },
    market_bets_session_ck: {
      code: "BET_SESSION_INVALID",
      kind: "validation",
    },
  },
};

