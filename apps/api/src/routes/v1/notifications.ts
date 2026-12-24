import { Hono } from "hono";
import { z } from "zod";
import { getUserNotificationPreferences } from "@repo/settings/server";
import { ok, parseJsonBody } from "../../lib/http";
import {
  syncWebTopicSubscriptions,
  unsubscribeWebUserTopic,
} from "../../lib/notifications";
import type { AppEnv } from "../../lib/types";
import { optionalUser } from "../../middleware/auth";

export const notificationsV1Routes = new Hono<AppEnv>();

notificationsV1Routes.use("*", optionalUser);

const subscribeSchema = z
  .object({
    token: z.string().trim().min(10).max(4096),
    marketResult: z.boolean().optional(),
    betWin: z.boolean().optional(),
  })
  .strict();

const unsubscribeSchema = z
  .object({
    token: z.string().trim().min(10).max(4096),
  })
  .strict();

notificationsV1Routes.post("/subscribe", async (c) => {
  const user = c.get("user");
  const body = await parseJsonBody(c, subscribeSchema);

  const prefs = user
    ? await getUserNotificationPreferences(user.id)
    : { marketResult: true, betWin: false };

  const res = await syncWebTopicSubscriptions({
    token: body.token,
    authId: user?.id ?? null,
    marketResult: body.marketResult ?? prefs.marketResult,
    betWin: body.betWin ?? prefs.betWin,
  });

  return ok(c, res);
});

notificationsV1Routes.post("/unsubscribe", async (c) => {
  const user = c.get("user");
  const body = await parseJsonBody(c, unsubscribeSchema);
  if (!user) {
    return ok(c, { unsubscribed: false });
  }
  const res = await unsubscribeWebUserTopic(body.token, user.id);
  return ok(c, res);
});
