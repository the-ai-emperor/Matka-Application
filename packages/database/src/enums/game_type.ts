import * as t from "drizzle-orm/pg-core";

export const gameTypeValues = [
  "single_ank",
  "jodi",
  "single_panna",
  "double_panna",
  "triple_panna",
  "half_sangam",
  "full_sangam",
] as const;

export type GameType = (typeof gameTypeValues)[number];

export const gameTypeEnum = t.pgEnum("game_type", gameTypeValues);
