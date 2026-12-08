import { getUserMarketsData } from "@repo/markets/server";
import { optionsResponse, publicRoute } from "@/lib/http/route.server";

export const dynamic = "force-dynamic";

export const OPTIONS = () => optionsResponse();

export const GET = publicRoute(() => getUserMarketsData(), {
  cacheControl: "public, max-age=15, stale-while-revalidate=30",
});

