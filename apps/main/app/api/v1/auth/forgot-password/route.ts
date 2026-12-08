import { forgotPasswordRequestSchema } from "@repo/auth/schemas";
import * as authService from "@repo/auth/server";
import { optionsResponse, publicMutationRoute } from "@/lib/http/route.server";

export const dynamic = "force-dynamic";

export const OPTIONS = () => optionsResponse();

export const POST = publicMutationRoute(
  { body: forgotPasswordRequestSchema },
  ({ body }) => authService.requestPasswordReset(body),
);

