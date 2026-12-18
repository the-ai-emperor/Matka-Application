import type { DbErrorGroup } from "../../../errors";

export const paymentsErrors: DbErrorGroup = {
  constraints: {
    payments_amount_positive_ck: {
      code: "VALIDATION",
      kind: "validation",
    },
    payments_gateway_order_id_uidx: {
      code: "CONFLICT",
      kind: "conflict",
    },
  },
};
