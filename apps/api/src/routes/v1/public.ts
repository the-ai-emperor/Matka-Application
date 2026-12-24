import { Hono } from "hono";
import {
  getMarketChartResults,
  getUserMarketsData,
  listMarkets,
} from "@repo/markets/server";
import { ok } from "../../lib/http";
import { withPublicCache } from "../../lib/public-cache";
import { getCachedLiveUsersPrediction } from "../../lib/app-settings";
import {
  getDefaultGameRatesPayload,
  getLandingPayload,
  getPublicSettingsPayload,
} from "../../lib/public-payloads";
import type { AppEnv } from "../../lib/types";

export const publicV1Routes = new Hono<AppEnv>();

publicV1Routes.get("/landing", async (c) => {
  const data = await withPublicCache(
    "public:landing",
    () => getLandingPayload(),
    10_000,
  );
  return ok(c, data, {
    cacheControl: "public, max-age=15, stale-while-revalidate=30",
  });
});

publicV1Routes.get("/markets", async (c) => {
  const data = await withPublicCache(
    "markets:user-data",
    () => getUserMarketsData(),
    10_000,
  );
  return ok(c, data, {
    cacheControl: "public, max-age=15, stale-while-revalidate=30",
  });
});

publicV1Routes.get("/charts", async (c) => {
  const marketId = c.req.query("id")?.trim() || "";

  const [markets, chartData] = await Promise.all([
    withPublicCache("markets:list", () => listMarkets(), 15_000),
    marketId
      ? withPublicCache(
          `markets:chart:${marketId}`,
          () =>
            getMarketChartResults({ marketId, days: 365 }).catch(() => ({
              market: null,
              results: [],
            })),
          15_000,
        )
      : Promise.resolve(null),
  ]);

  return ok(
    c,
    {
      markets,
      selectedMarketId: marketId || null,
      results: chartData?.results ?? [],
    },
    {
      cacheControl: "public, max-age=30, stale-while-revalidate=60",
    },
  );
});

publicV1Routes.get("/game-rates", async (c) => {
  const data = await withPublicCache(
    "public:game-rates",
    () => getDefaultGameRatesPayload(),
    30_000,
  );
  return ok(c, data, {
    cacheControl: "public, max-age=60, stale-while-revalidate=120",
  });
});

publicV1Routes.get("/live-users", async (c) => {
  const data = await getCachedLiveUsersPrediction();
  return ok(c, data, {
    cacheControl: "public, max-age=60, stale-while-revalidate=120",
  });
});

publicV1Routes.get("/settings", async (c) => {
  const data = await withPublicCache(
    "public:settings-payload",
    () => getPublicSettingsPayload(),
    15_000,
  );
  return ok(c, data, {
    cacheControl: "public, max-age=30, stale-while-revalidate=60",
  });
});
