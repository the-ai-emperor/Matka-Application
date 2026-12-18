import { getLiveUsersPrediction } from "@repo/settings/server";
import { optionsResponse, publicRoute } from "@/lib/http/route.server";

export const dynamic = "force-dynamic";

export const OPTIONS = () => optionsResponse();

export const GET = publicRoute(() => getLiveUsersPrediction(), {
  cacheControl: "public, max-age=60, stale-while-revalidate=120",
});

