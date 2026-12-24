import { Hono } from "hono";
import * as referralsService from "@repo/referrals/server";
import { ok } from "../../lib/http";
import type { AppEnv } from "../../lib/types";
import { requireUser } from "../../middleware/auth";

export const referralsV1Routes = new Hono<AppEnv>();

referralsV1Routes.use("*", requireUser);

referralsV1Routes.get("/", async (c) => {
  const user = c.get("user")!;
  const data = await referralsService.getUserReferralsPageData(user.id);
  return ok(c, data);
});

