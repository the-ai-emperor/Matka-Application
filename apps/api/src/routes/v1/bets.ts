import { Hono } from "hono";
import { listBetsSchema, placeBetsSchema } from "@repo/markets/schemas";
import * as marketsService from "@repo/markets/server";
import { ok, parseJsonBody } from "../../lib/http";
import type { AppEnv } from "../../lib/types";
import { requireUser } from "../../middleware/auth";

export const betsV1Routes = new Hono<AppEnv>();

betsV1Routes.use("*", requireUser);

const listUserBetsInputSchema = listBetsSchema.omit({ authId: true });

betsV1Routes.post("/list", async (c) => {
  const user = c.get("user")!;
  const body = await parseJsonBody(c, listUserBetsInputSchema);
  const result = await marketsService.listUserBets(user, body);
  return ok(c, result);
});

betsV1Routes.post("/", async (c) => {
  const user = c.get("user")!;
  const body = await parseJsonBody(c, placeBetsSchema);
  const result = await marketsService.placeMarketBets(user, body);
  return ok(c, result, { status: 201 });
});

