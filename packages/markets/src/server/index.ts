import "server-only";

export {
  listMarkets,
  listMarketsForAdmin,
  createMarketByAdmin,
  updateMarketByAdmin,
  deleteMarketByAdmin,
  createMarketHolidayByAdmin,
  deleteMarketHolidayByAdmin,
  listGameRatesForAdmin,
  getGameRateByIdForAdmin,
  createGameRateByAdmin,
  updateGameRateByAdmin,
  deleteGameRateByAdmin,
  getMarketDashboardSummaryForAdmin,
} from "./markets-service";

export {
  getDefaultGameRates,
  getUserMarketsData,
  type UserMarketsData,
} from "./user-markets-service";

export {
  placeMarketBets,
  listUserBets,
  listBetsForAdmin,
  getAdminBidsOverview,
  getBetByIdForAdmin,
  updateBetByAdmin,
  deleteBetByAdmin,
} from "./bets-service";

export {
  getResultsByDate,
  getResultForMarket,
  getResultById,
  getResultsListDateSummary,
  getMarketChartResults,
  previewMarketResult,
  getResultDetailsForAdmin,
  declareMarketResult,
  deleteMarketResult,
} from "./results-service";
