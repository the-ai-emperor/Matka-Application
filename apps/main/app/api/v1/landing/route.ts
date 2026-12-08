import { getLandingPayload } from "@/features/landing/landing.server";
import { optionsResponse, publicRoute } from "@/lib/http/route.server";

export const dynamic = "force-dynamic";

export const OPTIONS = () => optionsResponse();

export const GET = publicRoute(() => getLandingPayload(), {
  cacheControl: "public, max-age=15, stale-while-revalidate=30",
});

