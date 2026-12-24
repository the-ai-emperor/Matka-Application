import { Hono } from "hono";
import {
  getMarketChartResults,
  getUserMarketsData,
  listMarkets,
} from "@repo/markets/server";
import { getLiveUsersPrediction } from "@repo/settings/server";
import { ok } from "../../lib/http";
import {
  getDefaultGameRatesPayload,
  getLandingPayload,
  getPublicSettingsPayload,
} from "../../lib/public-payloads";
import type { AppEnv } from "../../lib/types";

export const publicV1Routes = new Hono<AppEnv>();

publicV1Routes.get("/landing", async (c) => {
  const data = await getLandingPayload();
  return ok(c, data, {
    cacheControl: "public, max-age=15, stale-while-revalidate=30",
  });
});

publicV1Routes.get("/markets", async (c) => {
  const data = await getUserMarketsData();
  return ok(c, data, {
    cacheControl: "public, max-age=15, stale-while-revalidate=30",
  });
});

publicV1Routes.get("/charts", async (c) => {
  const marketId = c.req.query("id")?.trim() || "";

  const [markets, chartData] = await Promise.all([
    listMarkets(),
    marketId
      ? getMarketChartResults({ marketId, days: 365 }).catch(() => ({
          market: null,
          results: [],
        }))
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
  const data = await getDefaultGameRatesPayload();
  return ok(c, data, {
    cacheControl: "public, max-age=60, stale-while-revalidate=120",
  });
});

publicV1Routes.get("/live-users", async (c) => {
  const data = await getLiveUsersPrediction();
  return ok(c, data, {
    cacheControl: "public, max-age=60, stale-while-revalidate=120",
  });
});

publicV1Routes.get("/settings", async (c) => {
  const data = await getPublicSettingsPayload();
  return ok(c, data, {
    cacheControl: "public, max-age=30, stale-while-revalidate=60",
  });
});

