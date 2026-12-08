import { updateOwnProfileSchema } from "@repo/auth/schemas";
import * as authService from "@repo/auth/server";
import { authedRoute, optionsResponse } from "@/lib/http/route.server";

export const dynamic = "force-dynamic";

export const OPTIONS = () => optionsResponse();

export const PATCH = authedRoute(
  { body: updateOwnProfileSchema },
  ({ user, body }) => authService.updateOwnProfile(user, body),
);

