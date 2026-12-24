import { Hono } from "hono";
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
import { extractBearerToken, ok, parseJsonBody } from "../../lib/http";
import type { AppEnv } from "../../lib/types";

export const authV1Routes = new Hono<AppEnv>();

authV1Routes.post("/login", async (c) => {
  const body = await parseJsonBody(c, loginSchema);
  const result = await authService.loginWithPin(body);
  return ok(c, result);
});

authV1Routes.post("/register", async (c) => {
  const body = await parseJsonBody(c, registerSchema);
  const result = await authService.registerUser(body);
  return ok(c, result);
});

authV1Routes.post("/verify-otp", async (c) => {
  const body = await parseJsonBody(c, verifyOtpSchema);
  const session = await authService.verifyRegistrationOtp({
    phone: body.phone,
    otp: body.otp,
  });

  const [, welcomeOutcome] = await Promise.all([
    referralsService
      .completeSignupReferral({
        authId: session.user.id,
        referralCode: body.referralCode,
      })
      .catch(() => {}),
    bonusesService.processWelcomeBonuses(session.user.id).catch(() => null),
  ]);

  const finalSession: AuthSession =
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

  return ok(c, finalSession);
});

authV1Routes.post("/resend-otp", async (c) => {
  const body = await parseJsonBody(c, resendOtpSchema);
  const result = await authService.resendAuthOtp(body);
  return ok(c, result);
});

authV1Routes.post("/forgot-password", async (c) => {
  const body = await parseJsonBody(c, forgotPasswordRequestSchema);
  const result = await authService.requestPasswordReset(body);
  return ok(c, result);
});

authV1Routes.post("/reset-password", async (c) => {
  const body = await parseJsonBody(c, forgotPasswordResetSchema);
  const result = await authService.resetPasswordWithOtp(body);
  return ok(c, result);
});

authV1Routes.get("/session", async (c) => {
  const token = extractBearerToken(c);
  if (!token) {
    return ok(c, { session: null, cookieRestored: false });
  }

  const session = await authService.getSessionFromToken(token);
  return ok(c, {
    session,
    cookieRestored: false,
  });
});

authV1Routes.post("/logout", (c) => {
  return ok(c, { loggedOut: true as const });
});

