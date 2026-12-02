import type { DbErrorGroup } from "../../../errors";

export const authErrors: DbErrorGroup = {
  constraints: {
    auth_phone_uq: {
      code: "PHONE_ALREADY_EXISTS",
      kind: "conflict",
    },
    auth_phone_ck: {
      code: "INVALID_PHONE",
      kind: "validation",
    },
  },
};
