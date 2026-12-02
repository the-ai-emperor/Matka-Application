"use server";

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
import { setAuthCookie } from "@/lib/auth.server";
import { authedAction } from "@/lib/safe-action.server";

export const getUserReferralSummaryAction = authedAction
  .metadata({ name: "profile.referralSummary" })
  .inputSchema(z.void())
  .action(async ({ ctx }) => {
    return referralsService.getUserReferralSummary(ctx.user.id);
  });

export const updateOwnProfileAction = authedAction
  .metadata({ name: "profile.updateName" })
  .inputSchema(updateOwnProfileSchema)
  .action(async ({ ctx, parsedInput }) => {
    return authService.updateOwnProfile(ctx.user, parsedInput);
  });

export const changeOwnPinAction = authedAction
  .metadata({ name: "profile.changePin" })
  .inputSchema(changeOwnPinSchema)
  .action(async ({ ctx, parsedInput }) => {
    return authService.changeOwnPin(ctx.user, parsedInput);
  });

export const changeOwnPhoneAction = authedAction
  .metadata({ name: "profile.changePhone" })
  .inputSchema(changeOwnPhoneSchema)
  .action(async ({ ctx, parsedInput }) => {
    const session = await authService.changeOwnPhone(ctx.user, parsedInput);
    await setAuthCookie(session.token);
    return session;
  });

export const requestOwnPinResetAction = authedAction
  .metadata({ name: "profile.requestPinReset" })
  .inputSchema(z.void())
  .action(async ({ ctx }) => {
    return authService.requestPasswordReset({ phone: ctx.user.phone });
  });

const resetOwnPinSchema = z
  .object({
    otp: otpCodeSchema,
    pin: pinSchema,
  })
  .strict();

export const resetOwnPinWithOtpAction = authedAction
  .metadata({ name: "profile.resetPinWithOtp" })
  .inputSchema(resetOwnPinSchema)
  .action(async ({ ctx, parsedInput }) => {
    return authService.resetPasswordWithOtp({
      phone: ctx.user.phone,
      otp: parsedInput.otp,
      pin: parsedInput.pin,
      confirmPin: parsedInput.pin,
    });
  });

