import { changeOwnPinSchema } from "@repo/auth/schemas";
import * as authService from "@repo/auth/server";
import { authedRoute, optionsResponse } from "@/lib/http/route.server";

export const dynamic = "force-dynamic";

export const OPTIONS = () => optionsResponse();

export const POST = authedRoute(
  { body: changeOwnPinSchema },
  ({ user, body }) => authService.changeOwnPin(user, body),
);

