import { getMarketChartResults, listMarkets } from "@repo/markets/server";
import { optionsResponse, publicRoute } from "@/lib/http/route.server";

export const dynamic = "force-dynamic";

export const OPTIONS = () => optionsResponse();

export const GET = publicRoute(
  async ({ request }) => {
    const url = new URL(request.url);
    const marketId = url.searchParams.get("id")?.trim() || "";

    const [markets, chartData] = await Promise.all([
      listMarkets(),
      marketId
        ? getMarketChartResults({ marketId, days: 365 }).catch(() => ({
            market: null,
            results: [],
          }))
        : Promise.resolve(null),
    ]);

    return {
      markets,
      selectedMarketId: marketId || null,
      results: chartData?.results ?? [],
    };
  },
  { cacheControl: "public, max-age=30, stale-while-revalidate=60" },
);

