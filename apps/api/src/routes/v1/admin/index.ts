import { Hono } from "hono";
import { z } from "zod";
import { invalidateAdminUserDataScopeCache } from "@repo/database/server";
import {
  adminCreateUserSchema,
  adminListUsersSchema,
  adminUpdateUserPinSchema,
  adminUpdateUserProfileSchema,
  adminUpdateUserStatusSchema,
  adminUpdateUserTypeSchema,
  adminUpdateWalletStatusSchema,
  adminUpdateWalletWithdrawalSchema,
  adminUserIdSchema,
} from "@repo/auth/schemas";
import * as authService from "@repo/auth/server";
import {
  adminBonusStatsSchema,
  bonusIdSchema,
  createBonusSchema,
  listBonusClaimsSchema,
  toggleBonusActiveSchema,
  toggleBonusFeaturedSchema,
  updateBonusSchema,
} from "@repo/bonuses/schemas";
import * as bonusesService from "@repo/bonuses/server";
import {
  betIdSchema,
  bidsOverviewSchema,
  createGameRateSchema,
  createMarketHolidaySchema,
  createMarketSchema,
  declareMarketResultSchema,
  deleteMarketResultSchema,
  gameRateIdSchema,
  listBetsSchema,
  listGameRatesSchema,
  marketDashboardSummarySchema,
  marketHolidayIdSchema,
  marketIdSchema,
  previewMarketResultSchema,
  resultByDateSchema,
  resultDetailsSchema,
  resultForMarketSchema,
  resultIdSchema,
  updateBetSchema,
  updateGameRateSchema,
  updateMarketSchema,
} from "@repo/markets/schemas";
import * as marketsService from "@repo/markets/server";
import {
  adminListReferralsSchema,
  adminReferralIdSchema,
} from "@repo/referrals/schemas";
import * as referralsService from "@repo/referrals/server";
import {
  listSettingsSchema,
  resetSettingSchema,
  toggleSettingBookmarkSchema,
  upsertSettingSchema,
} from "@repo/settings/schemas";
import * as settingsService from "@repo/settings/server";
import {
  adminWalletAdjustmentSchema,
  listPaymentsSchema,
  listTransactionsSchema,
  paymentIdSchema,
  paymentStatsParamsSchema,
  transactionIdSchema,
  transactionStatsParamsSchema,
  updateTransactionDetailsSchema,
  updateTransactionStatusSchema,
} from "@repo/transactions/schemas";
import * as transactionsService from "@repo/transactions/server";
import { fetchAdminDashboardData } from "../../../lib/dashboard-data";
import { ok, parseJsonBody } from "../../../lib/http";
import {
  dispatchCustomBroadcastNotification,
  dispatchResultDeclaredNotifications,
} from "../../../lib/notifications";
import { invalidatePublicCache } from "../../../lib/public-cache";
import type { AppEnv } from "../../../lib/types";
import { requireAdmin } from "../../../middleware/auth";
import { adminAuthV1Routes } from "./auth";

export const adminV1Routes = new Hono<AppEnv>();

// Public admin auth endpoints
adminV1Routes.route("/auth", adminAuthV1Routes);

// Protected admin endpoints
const protectedAdmin = new Hono<AppEnv>();
protectedAdmin.use("*", requireAdmin);

const INVALIDATING_ADMIN_PATHS = new Set([
  "/markets/create",
  "/markets/update",
  "/markets/delete",
  "/markets/holidays/create",
  "/markets/holidays/delete",
  "/game-rates/create",
  "/game-rates/update",
  "/game-rates/delete",
  "/results/declare",
  "/results/delete",
  "/bonuses/create",
  "/bonuses/update",
  "/bonuses/toggle-active",
  "/bonuses/toggle-featured",
  "/bonuses/delete",
  "/settings/upsert",
  "/settings/reset",
]);

protectedAdmin.use("*", async (c, next) => {
  await next();
  if (!c.res.ok) return;
  const subPath = c.req.path.replace(/^\/api\/v1\/admin/, "");
  if (!INVALIDATING_ADMIN_PATHS.has(subPath)) return;

  if (subPath.startsWith("/settings/")) {
    invalidateAdminUserDataScopeCache();
    invalidatePublicCache("settings:");
    invalidatePublicCache("public:landing");
    return;
  }
  if (subPath.startsWith("/bonuses/")) {
    invalidatePublicCache("bonuses:");
    return;
  }
  if (subPath.startsWith("/markets/") || subPath.startsWith("/results/")) {
    invalidatePublicCache("markets:");
    invalidatePublicCache("public:landing");
    return;
  }
  if (subPath.startsWith("/game-rates/")) {
    invalidatePublicCache("public:game-rates");
    invalidatePublicCache("markets:");
    invalidatePublicCache("public:landing");
    return;
  }
  invalidatePublicCache();
});

const dashboardFilterSchema = z.object({
  dateFrom: z.string().trim().optional(),
  dateTo: z.string().trim().optional(),
});

// Dashboard
protectedAdmin.post("/dashboard", async (c) => {
  const admin = c.get("admin")!;
  const body = await parseJsonBody(c, dashboardFilterSchema);
  return ok(c, await fetchAdminDashboardData(admin, body));
});

// Users
protectedAdmin.post("/users/list", async (c) => {
  const body = await parseJsonBody(c, adminListUsersSchema);
  return ok(c, await authService.listUsersForAdmin(c.get("admin")!, body));
});
protectedAdmin.post("/users/create", async (c) => {
  const body = await parseJsonBody(c, adminCreateUserSchema);
  return ok(c, await authService.createUserByAdmin(c.get("admin")!, body), {
    status: 201,
  });
});
protectedAdmin.post("/users/get", async (c) => {
  const body = await parseJsonBody(c, adminUserIdSchema);
  return ok(c, await authService.getUserByIdForAdmin(c.get("admin")!, body.id));
});
protectedAdmin.post("/users/update-profile", async (c) => {
  const body = await parseJsonBody(c, adminUpdateUserProfileSchema);
  return ok(
    c,
    await authService.updateUserProfileByAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/users/update-pin", async (c) => {
  const body = await parseJsonBody(c, adminUpdateUserPinSchema);
  return ok(c, await authService.updateUserPinByAdmin(c.get("admin")!, body));
});
protectedAdmin.post("/users/update-status", async (c) => {
  const body = await parseJsonBody(c, adminUpdateUserStatusSchema);
  return ok(
    c,
    await authService.updateUserStatusByAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/users/update-type", async (c) => {
  const body = await parseJsonBody(c, adminUpdateUserTypeSchema);
  return ok(c, await authService.updateUserTypeByAdmin(c.get("admin")!, body));
});
protectedAdmin.post("/users/update-wallet-status", async (c) => {
  const body = await parseJsonBody(c, adminUpdateWalletStatusSchema);
  return ok(
    c,
    await authService.updateUserWalletStatusByAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/users/update-withdrawal", async (c) => {
  const body = await parseJsonBody(c, adminUpdateWalletWithdrawalSchema);
  return ok(
    c,
    await authService.updateUserWithdrawalByAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/users/delete", async (c) => {
  const body = await parseJsonBody(c, adminUserIdSchema);
  return ok(c, await authService.deleteUserByAdmin(c.get("admin")!, body.id));
});

// Markets
protectedAdmin.post("/markets/list", async (c) => {
  return ok(c, await marketsService.listMarketsForAdmin(c.get("admin")!));
});
protectedAdmin.post("/markets/create", async (c) => {
  const body = await parseJsonBody(c, createMarketSchema);
  return ok(c, await marketsService.createMarketByAdmin(c.get("admin")!, body), {
    status: 201,
  });
});
protectedAdmin.post("/markets/update", async (c) => {
  const body = await parseJsonBody(c, updateMarketSchema);
  return ok(c, await marketsService.updateMarketByAdmin(c.get("admin")!, body));
});
protectedAdmin.post("/markets/delete", async (c) => {
  const body = await parseJsonBody(c, marketIdSchema);
  return ok(
    c,
    await marketsService.deleteMarketByAdmin(c.get("admin")!, body.id),
  );
});
protectedAdmin.post("/markets/holidays/create", async (c) => {
  const body = await parseJsonBody(c, createMarketHolidaySchema);
  return ok(
    c,
    await marketsService.createMarketHolidayByAdmin(c.get("admin")!, body),
    { status: 201 },
  );
});
protectedAdmin.post("/markets/holidays/delete", async (c) => {
  const body = await parseJsonBody(c, marketHolidayIdSchema);
  return ok(
    c,
    await marketsService.deleteMarketHolidayByAdmin(c.get("admin")!, body.id),
  );
});
protectedAdmin.post("/markets/dashboard-summary", async (c) => {
  const body = await parseJsonBody(c, marketDashboardSummarySchema);
  return ok(
    c,
    await marketsService.getMarketDashboardSummaryForAdmin(
      c.get("admin")!,
      body,
    ),
  );
});

// Game Rates
protectedAdmin.post("/game-rates/list", async (c) => {
  const body = await parseJsonBody(c, listGameRatesSchema);
  return ok(
    c,
    await marketsService.listGameRatesForAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/game-rates/get", async (c) => {
  const body = await parseJsonBody(c, gameRateIdSchema);
  return ok(
    c,
    await marketsService.getGameRateByIdForAdmin(c.get("admin")!, body.id),
  );
});
protectedAdmin.post("/game-rates/create", async (c) => {
  const body = await parseJsonBody(c, createGameRateSchema);
  return ok(
    c,
    await marketsService.createGameRateByAdmin(c.get("admin")!, body),
    { status: 201 },
  );
});
protectedAdmin.post("/game-rates/update", async (c) => {
  const body = await parseJsonBody(c, updateGameRateSchema);
  return ok(
    c,
    await marketsService.updateGameRateByAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/game-rates/delete", async (c) => {
  const body = await parseJsonBody(c, gameRateIdSchema);
  return ok(
    c,
    await marketsService.deleteGameRateByAdmin(c.get("admin")!, body.id),
  );
});

// Results
protectedAdmin.post("/results/by-date", async (c) => {
  const body = await parseJsonBody(c, resultByDateSchema);
  return ok(
    c,
    await marketsService.getResultsByDate(c.get("admin")!, body.resultDate),
  );
});
protectedAdmin.post("/results/for-market", async (c) => {
  const body = await parseJsonBody(c, resultForMarketSchema);
  return ok(
    c,
    await marketsService.getResultForMarket(
      c.get("admin")!,
      body.marketId,
      body.resultDate,
    ),
  );
});
protectedAdmin.post("/results/by-id", async (c) => {
  const body = await parseJsonBody(c, resultIdSchema);
  return ok(
    c,
    await marketsService.getResultById(c.get("admin")!, body.resultId),
  );
});
protectedAdmin.post("/results/list-summary", async (c) => {
  const body = await parseJsonBody(c, resultByDateSchema);
  return ok(
    c,
    await marketsService.getResultsListDateSummary(
      c.get("admin")!,
      body.resultDate,
    ),
  );
});
protectedAdmin.post("/results/preview", async (c) => {
  const body = await parseJsonBody(c, previewMarketResultSchema);
  return ok(c, await marketsService.previewMarketResult(c.get("admin")!, body));
});
protectedAdmin.post("/results/details", async (c) => {
  const body = await parseJsonBody(c, resultDetailsSchema);
  return ok(
    c,
    await marketsService.getResultDetailsForAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/results/declare", async (c) => {
  const body = await parseJsonBody(c, declareMarketResultSchema);
  const declared = await marketsService.declareMarketResult(
    c.get("admin")!,
    body,
  );
  void dispatchResultDeclaredNotifications({
    result: declared.result,
    declareType: body.declareType,
  }).catch(() => {});
  return ok(c, declared);
});
protectedAdmin.post("/results/delete", async (c) => {
  const body = await parseJsonBody(c, deleteMarketResultSchema);
  return ok(
    c,
    await marketsService.deleteMarketResult(c.get("admin")!, body.resultId),
  );
});

// Bids
protectedAdmin.post("/bids/list", async (c) => {
  const body = await parseJsonBody(c, listBetsSchema);
  return ok(c, await marketsService.listBetsForAdmin(c.get("admin")!, body));
});
protectedAdmin.post("/bids/overview", async (c) => {
  const body = await parseJsonBody(c, bidsOverviewSchema);
  return ok(
    c,
    await marketsService.getAdminBidsOverview(c.get("admin")!, body),
  );
});
protectedAdmin.post("/bids/get", async (c) => {
  const body = await parseJsonBody(c, betIdSchema);
  return ok(
    c,
    await marketsService.getBetByIdForAdmin(c.get("admin")!, body.id),
  );
});
protectedAdmin.post("/bids/update", async (c) => {
  const body = await parseJsonBody(c, updateBetSchema);
  return ok(c, await marketsService.updateBetByAdmin(c.get("admin")!, body));
});
protectedAdmin.post("/bids/delete", async (c) => {
  const body = await parseJsonBody(c, betIdSchema);
  return ok(c, await marketsService.deleteBetByAdmin(c.get("admin")!, body.id));
});

// Transactions
protectedAdmin.post("/transactions/list", async (c) => {
  const body = await parseJsonBody(c, listTransactionsSchema);
  return ok(
    c,
    await transactionsService.listTransactionsForAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/transactions/stats", async (c) => {
  const body = await parseJsonBody(c, transactionStatsParamsSchema);
  return ok(
    c,
    await transactionsService.getTransactionStatsForAdmin(
      c.get("admin")!,
      body,
    ),
  );
});
protectedAdmin.post("/transactions/detail", async (c) => {
  const body = await parseJsonBody(c, transactionIdSchema);
  return ok(
    c,
    await transactionsService.getTransactionByIdForAdmin(
      c.get("admin")!,
      body.id,
    ),
  );
});
protectedAdmin.post("/transactions/update-status", async (c) => {
  const body = await parseJsonBody(c, updateTransactionStatusSchema);
  return ok(
    c,
    await transactionsService.updateTransactionStatusByAdmin(
      c.get("admin")!,
      body,
    ),
  );
});
protectedAdmin.post("/transactions/update", async (c) => {
  const body = await parseJsonBody(c, updateTransactionDetailsSchema);
  return ok(
    c,
    await transactionsService.updateTransactionDetailsByAdmin(
      c.get("admin")!,
      body,
    ),
  );
});
protectedAdmin.post("/transactions/delete", async (c) => {
  const body = await parseJsonBody(c, transactionIdSchema);
  return ok(
    c,
    await transactionsService.deleteTransactionByAdmin(
      c.get("admin")!,
      body.id,
    ),
  );
});
protectedAdmin.post("/transactions/adjust-wallet", async (c) => {
  const body = await parseJsonBody(c, adminWalletAdjustmentSchema);
  return ok(
    c,
    await transactionsService.adjustUserWalletByAdmin(c.get("admin")!, body),
  );
});

// Payments
protectedAdmin.post("/payments/list", async (c) => {
  const body = await parseJsonBody(c, listPaymentsSchema);
  return ok(
    c,
    await transactionsService.listPaymentsForAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/payments/stats", async (c) => {
  const body = await parseJsonBody(c, paymentStatsParamsSchema);
  return ok(
    c,
    await transactionsService.getPaymentStatsForAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/payments/detail", async (c) => {
  const body = await parseJsonBody(c, paymentIdSchema);
  return ok(
    c,
    await transactionsService.getPaymentByIdForAdmin(c.get("admin")!, body.id),
  );
});
protectedAdmin.post("/payments/verify", async (c) => {
  const body = await parseJsonBody(c, paymentIdSchema);
  return ok(
    c,
    await transactionsService.verifyPaymentByAdmin(c.get("admin")!, body.id),
  );
});
protectedAdmin.post("/payments/cancel", async (c) => {
  const body = await parseJsonBody(c, paymentIdSchema);
  return ok(
    c,
    await transactionsService.cancelPaymentByAdmin(c.get("admin")!, body.id),
  );
});

// Bonuses
protectedAdmin.post("/bonuses/list", async (c) => {
  return ok(c, await bonusesService.listBonusesForAdmin(c.get("admin")!));
});
protectedAdmin.post("/bonuses/stats", async (c) => {
  const body = await parseJsonBody(c, adminBonusStatsSchema);
  return ok(
    c,
    await bonusesService.getAdminBonusStats(c.get("admin")!, body),
  );
});
protectedAdmin.post("/bonuses/by-id", async (c) => {
  const body = await parseJsonBody(c, bonusIdSchema);
  return ok(
    c,
    await bonusesService.getBonusByIdForAdmin(c.get("admin")!, body.id),
  );
});
protectedAdmin.post("/bonuses/claims/list", async (c) => {
  const body = await parseJsonBody(c, listBonusClaimsSchema);
  return ok(
    c,
    await bonusesService.listBonusClaimsForAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/bonuses/create", async (c) => {
  const body = await parseJsonBody(c, createBonusSchema);
  return ok(
    c,
    await bonusesService.createBonusByAdmin(c.get("admin")!, body),
    { status: 201 },
  );
});
protectedAdmin.post("/bonuses/update", async (c) => {
  const body = await parseJsonBody(c, updateBonusSchema);
  return ok(
    c,
    await bonusesService.updateBonusByAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/bonuses/toggle-active", async (c) => {
  const body = await parseJsonBody(c, toggleBonusActiveSchema);
  return ok(
    c,
    await bonusesService.toggleBonusActiveByAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/bonuses/toggle-featured", async (c) => {
  const body = await parseJsonBody(c, toggleBonusFeaturedSchema);
  return ok(
    c,
    await bonusesService.toggleBonusFeaturedByAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/bonuses/delete", async (c) => {
  const body = await parseJsonBody(c, bonusIdSchema);
  return ok(
    c,
    await bonusesService.deleteBonusByAdmin(c.get("admin")!, body.id),
  );
});

// Referrals
protectedAdmin.post("/referrals/list", async (c) => {
  const body = await parseJsonBody(c, adminListReferralsSchema);
  return ok(
    c,
    await referralsService.listReferralsForAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/referrals/get", async (c) => {
  const body = await parseJsonBody(c, adminReferralIdSchema);
  return ok(
    c,
    await referralsService.getReferralByIdForAdmin(c.get("admin")!, body.id),
  );
});

// Settings
protectedAdmin.post("/settings/list", async (c) => {
  const body = await parseJsonBody(c, listSettingsSchema);
  return ok(
    c,
    await settingsService.listSettingsForAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/settings/upsert", async (c) => {
  const body = await parseJsonBody(c, upsertSettingSchema);
  return ok(
    c,
    await settingsService.upsertSettingByAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/settings/reset", async (c) => {
  const body = await parseJsonBody(c, resetSettingSchema);
  return ok(
    c,
    await settingsService.resetSettingByAdmin(c.get("admin")!, body),
  );
});
protectedAdmin.post("/settings/toggle-bookmark", async (c) => {
  const body = await parseJsonBody(c, toggleSettingBookmarkSchema);
  return ok(
    c,
    await settingsService.toggleSettingBookmarkByAdmin(c.get("admin")!, body),
  );
});

// Custom Notifications Broadcast
const customNotificationSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(120),
    body: z.string().trim().min(1, "Message is required").max(500),
    link: z.string().trim().max(500).optional(),
  })
  .strict();

protectedAdmin.post("/notifications/send", async (c) => {
  const body = await parseJsonBody(c, customNotificationSchema);
  const outcome = await dispatchCustomBroadcastNotification(body);
  return ok(c, outcome);
});

adminV1Routes.route("/", protectedAdmin);

