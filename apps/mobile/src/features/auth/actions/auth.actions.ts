"use server";

import { z } from "zod";
import type { SessionHydrationData } from "@repo/auth/components/auth-bootstrap";
import {
  forgotPasswordRequestSchema,
  forgotPasswordResetSchema,
  loginSchema,
  registerSchema,
  resendOtpSchema,
  verifyOtpSchema,
} from "@repo/auth/schemas";
import * as authService from "@repo/auth/server";
import type { AuthSession } from "@repo/auth/types";
import * as bonusesService from "@repo/bonuses/server";
import * as referralsService from "@repo/referrals/server";
import {
  clearAuthCookie,
  getAuthCookie,
  setAuthCookie,
} from "@/lib/auth.server";
import { actionClient } from "@/lib/safe-action.server";

const getSessionInputSchema = z
  .object({
    token: z.string().trim().min(1).optional(),
  })
  .strict()
  .optional();

export const loginAction = actionClient
  .metadata({ name: "auth.login" })
  .inputSchema(loginSchema)
  .action(async ({ parsedInput }) => {
    const result = await authService.loginWithPin(parsedInput);
    if (result.status === "authenticated") {
      await setAuthCookie(result.session.token);
    }
    return result;
  });

export const registerAction = actionClient
  .metadata({ name: "auth.register" })
  .inputSchema(registerSchema)
  .action(async ({ parsedInput }) => {
    return authService.registerUser(parsedInput);
  });

export const verifyOtpAction = actionClient
  .metadata({ name: "auth.verifyOtp" })
  .inputSchema(verifyOtpSchema)
  .action(async ({ parsedInput }) => {
    const session = await authService.verifyRegistrationOtp({
      phone: parsedInput.phone,
      otp: parsedInput.otp,
    });
    await referralsService
      .completeSignupReferral({
        authId: session.user.id,
        referralCode: parsedInput.referralCode,
      })
      .catch(() => {});
    const welcomeOutcome = await bonusesService
      .processWelcomeBonuses(session.user.id)
      .catch(() => null);
    const updatedSession: AuthSession =
      welcomeOutcome?.newBalance !== null &&
      welcomeOutcome?.newBalance !== undefined
        ? {
            ...session,
            user: {
              ...session.user,
              balance: welcomeOutcome.newBalance,
            },
          }
        : session;
    await setAuthCookie(updatedSession.token);
    return updatedSession;
  });

export const resendOtpAction = actionClient
  .metadata({ name: "auth.resendOtp" })
  .inputSchema(resendOtpSchema)
  .action(async ({ parsedInput }) => {
    return authService.resendAuthOtp(parsedInput);
  });

export const forgotPasswordRequestAction = actionClient
  .metadata({ name: "auth.forgotPasswordRequest" })
  .inputSchema(forgotPasswordRequestSchema)
  .action(async ({ parsedInput }) => {
    return authService.requestPasswordReset(parsedInput);
  });

export const resetPasswordAction = actionClient
  .metadata({ name: "auth.resetPassword" })
  .inputSchema(forgotPasswordResetSchema)
  .action(async ({ parsedInput }) => {
    return authService.resetPasswordWithOtp(parsedInput);
  });

export const getSessionAction = actionClient
  .metadata({ name: "auth.getSession" })
  .inputSchema(getSessionInputSchema)
  .action(async ({ parsedInput }): Promise<SessionHydrationData> => {
    const cookieToken = await getAuthCookie();
    const resolved = await authService.resolveSessionFromTokens({
      cookieToken,
      fallbackToken: parsedInput?.token ?? null,
    });

    if (resolved.cookieRestored && resolved.session) {
      await setAuthCookie(resolved.session.token);
    } else if (resolved.shouldClearCookie) {
      await clearAuthCookie();
    }

    return {
      session: resolved.session,
      cookieRestored: resolved.cookieRestored,
    };
  });

export const logoutAction = actionClient
  .metadata({ name: "auth.logout" })
  .inputSchema(z.void())
  .action(async () => {
    await clearAuthCookie();
    return { loggedOut: true as const };
  });

