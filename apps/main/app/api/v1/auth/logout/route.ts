import { optionsResponse, publicMutationRoute } from "@/lib/http/route.server";

export const dynamic = "force-dynamic";

export const OPTIONS = () => optionsResponse();

export const POST = publicMutationRoute({}, async () => ({
  loggedOut: true as const,
}));

