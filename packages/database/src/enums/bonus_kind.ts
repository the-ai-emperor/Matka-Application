import * as t from "drizzle-orm/pg-core";

export const bonusKindValues = [
  "welcome",
  "referral",
  "referred",
  "first_bet",
  "first_deposit",
  "min_bet_amount",
  "min_deposit_amount",
] as const;

export type BonusKind = (typeof bonusKindValues)[number];

export const bonusKindEnum = t.pgEnum("bonus_kind", bonusKindValues);

