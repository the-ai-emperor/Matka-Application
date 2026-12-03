import type { DbErrorGroup } from "../../../errors";

export const marketResultsErrors: DbErrorGroup = {
  constraints: {
    market_results_market_id_result_date_uq: {
      code: "MARKET_RESULT_ALREADY_EXISTS",
      kind: "conflict",
    },
  },
};

