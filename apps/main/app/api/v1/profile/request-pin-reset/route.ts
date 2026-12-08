import * as authService from "@repo/auth/server";
import { authedRoute, optionsResponse } from "@/lib/http/route.server";

export const dynamic = "force-dynamic";

export const OPTIONS = () => optionsResponse();

export const POST = authedRoute({}, ({ user }) =>
  authService.requestPasswordReset({ phone: user.phone }),
);

