import { getDefaultGameRatesPayload } from "@/features/landing/landing.server";
import { optionsResponse, publicRoute } from "@/lib/http/route.server";

export const dynamic = "force-dynamic";

export const OPTIONS = () => optionsResponse();

export const GET = publicRoute(() => getDefaultGameRatesPayload(), {
  cacheControl: "public, max-age=60, stale-while-revalidate=120",
});

