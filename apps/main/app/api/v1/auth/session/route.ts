import type { SessionHydrationData } from "@repo/auth/components/auth-bootstrap";
import * as authService from "@repo/auth/server";
import {
  extractBearerToken,
  optionsResponse,
  publicRoute,
} from "@/lib/http/route.server";

export const dynamic = "force-dynamic";

export const OPTIONS = () => optionsResponse();

export const GET = publicRoute(
  async ({ request }): Promise<SessionHydrationData> => {
    const token = extractBearerToken(request);
    if (!token) {
      return { session: null, cookieRestored: false };
    }

    const session = await authService.getSessionFromToken(token);
    return {
      session,
      cookieRestored: false,
    };
  },
  { cacheControl: "private, no-store" },
);

