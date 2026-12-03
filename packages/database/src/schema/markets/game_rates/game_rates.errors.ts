import type { DbErrorGroup } from "../../../errors";

export const gameRatesErrors: DbErrorGroup = {
  constraints: {
    game_rates_default_uq: {
      code: "GAME_RATE_ALREADY_EXISTS",
      kind: "conflict",
    },
    game_rates_market_uq: {
      code: "GAME_RATE_ALREADY_EXISTS",
      kind: "conflict",
    },
  },
};
