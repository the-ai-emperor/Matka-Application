import { getPublicSettingsPayload } from "@/features/landing/landing.server";
import { optionsResponse, publicRoute } from "@/lib/http/route.server";

export const dynamic = "force-dynamic";

export const OPTIONS = () => optionsResponse();

export const GET = publicRoute(() => getPublicSettingsPayload(), {
  cacheControl: "public, max-age=30, stale-while-revalidate=60",
});

