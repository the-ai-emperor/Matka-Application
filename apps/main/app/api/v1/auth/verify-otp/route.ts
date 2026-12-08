import { verifyOtpSchema } from "@repo/auth/schemas";
import * as authService from "@repo/auth/server";
import type { AuthSession } from "@repo/auth/types";
import * as bonusesService from "@repo/bonuses/server";
import * as referralsService from "@repo/referrals/server";
import { optionsResponse, publicMutationRoute } from "@/lib/http/route.server";

export const dynamic = "force-dynamic";

export const OPTIONS = () => optionsResponse();

export const POST = publicMutationRoute(
  { body: verifyOtpSchema },
  async ({ body }): Promise<AuthSession> => {
    const session = await authService.verifyRegistrationOtp({
      phone: body.phone,
      otp: body.otp,
    });

    await referralsService
      .completeSignupReferral({
        authId: session.user.id,
        referralCode: body.referralCode,
      })
      .catch(() => {});

    const welcomeOutcome = await bonusesService
      .processWelcomeBonuses(session.user.id)
      .catch(() => null);

    if (
      welcomeOutcome?.newBalance !== null &&
      welcomeOutcome?.newBalance !== undefined
    ) {
      return {
        ...session,
        user: {
          ...session.user,
          balance: welcomeOutcome.newBalance,
        },
      };
    }

    return session;
  },
);

