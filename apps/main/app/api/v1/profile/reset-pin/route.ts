import { z } from "zod";
import { otpCodeSchema, pinSchema } from "@repo/auth/schemas";
import * as authService from "@repo/auth/server";
import { authedRoute, optionsResponse } from "@/lib/http/route.server";

export const dynamic = "force-dynamic";

const resetOwnPinSchema = z
  .object({
    otp: otpCodeSchema,
    pin: pinSchema,
  })
  .strict();

export const OPTIONS = () => optionsResponse();

export const POST = authedRoute({ body: resetOwnPinSchema }, ({ user, body }) =>
  authService.resetPasswordWithOtp({
    phone: user.phone,
    otp: body.otp,
    pin: body.pin,
    confirmPin: body.pin,
  }),
);

