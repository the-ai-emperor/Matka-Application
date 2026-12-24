import { Hono } from "hono";
import { z } from "zod";
import {
  changeOwnPhoneSchema,
  changeOwnPinSchema,
  otpCodeSchema,
  pinSchema,
  updateOwnProfileSchema,
} from "@repo/auth/schemas";
import * as authService from "@repo/auth/server";
import * as referralsService from "@repo/referrals/server";
import {
  getUserNotificationPreferences,
  updateUserNotificationPreferences,
} from "@repo/settings/server";
import { ok, parseJsonBody } from "../../lib/http";
import type { AppEnv } from "../../lib/types";
import { requireUser } from "../../middleware/auth";

export const profileV1Routes = new Hono<AppEnv>();

profileV1Routes.use("*", requireUser);

const resetOwnPinSchema = z
  .object({
    otp: otpCodeSchema,
    pin: pinSchema,
  })
  .strict();

profileV1Routes.get("/", (c) => {
  return ok(c, c.get("user")!);
});

profileV1Routes.patch("/", async (c) => {
  const user = c.get("user")!;
  const body = await parseJsonBody(c, updateOwnProfileSchema);
  const updated = await authService.updateOwnProfile(user, body);
  return ok(c, updated);
});

profileV1Routes.post("/change-pin", async (c) => {
  const user = c.get("user")!;
  const body = await parseJsonBody(c, changeOwnPinSchema);
  const result = await authService.changeOwnPin(user, body);
  return ok(c, result);
});

profileV1Routes.post("/change-phone", async (c) => {
  const user = c.get("user")!;
  const body = await parseJsonBody(c, changeOwnPhoneSchema);
  const session = await authService.changeOwnPhone(user, body);
  return ok(c, session);
});

profileV1Routes.post("/request-pin-reset", async (c) => {
  const user = c.get("user")!;
  const result = await authService.requestPasswordReset({ phone: user.phone });
  return ok(c, result);
});

profileV1Routes.post("/reset-pin", async (c) => {
  const user = c.get("user")!;
  const body = await parseJsonBody(c, resetOwnPinSchema);
  const result = await authService.resetPasswordWithOtp({
    phone: user.phone,
    otp: body.otp,
    pin: body.pin,
    confirmPin: body.pin,
  });
  return ok(c, result);
});

profileV1Routes.get("/referral-summary", async (c) => {
  const user = c.get("user")!;
  const summary = await referralsService.getUserReferralSummary(user.id);
  return ok(c, summary);
});

const notificationPreferencesSchema = z
  .object({
    betWin: z.boolean(),
    marketResult: z.boolean(),
  })
  .strict();

profileV1Routes.get("/notifications", async (c) => {
  const user = c.get("user")!;
  const prefs = await getUserNotificationPreferences(user.id);
  return ok(c, prefs);
});

profileV1Routes.patch("/notifications", async (c) => {
  const user = c.get("user")!;
  const body = await parseJsonBody(c, notificationPreferencesSchema);
  const prefs = await updateUserNotificationPreferences(user.id, body);
  return ok(c, prefs);
});

