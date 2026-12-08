"use server";

import {
  createMarketHolidaySchema,
  createMarketSchema,
  marketDashboardSummarySchema,
  marketHolidayIdSchema,
  marketIdSchema,
  updateMarketSchema,
} from "@repo/markets/schemas";
import * as marketsService from "@repo/markets/server";
import { adminAction } from "@/lib/safe-action.server";

export const listMarketsAction = adminAction
  .metadata({ name: "admin.markets.list" })
  .action(async ({ ctx }) => {
    return marketsService.listMarketsForAdmin(ctx.user);
  });

export const createMarketAction = adminAction
  .metadata({ name: "admin.markets.create" })
  .inputSchema(createMarketSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.createMarketByAdmin(ctx.user, parsedInput);
  });

export const updateMarketAction = adminAction
  .metadata({ name: "admin.markets.update" })
  .inputSchema(updateMarketSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.updateMarketByAdmin(ctx.user, parsedInput);
  });

export const deleteMarketAction = adminAction
  .metadata({ name: "admin.markets.delete" })
  .inputSchema(marketIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.deleteMarketByAdmin(ctx.user, parsedInput.id);
  });

export const createMarketHolidayAction = adminAction
  .metadata({ name: "admin.markets.holiday.create" })
  .inputSchema(createMarketHolidaySchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.createMarketHolidayByAdmin(ctx.user, parsedInput);
  });

export const deleteMarketHolidayAction = adminAction
  .metadata({ name: "admin.markets.holiday.delete" })
  .inputSchema(marketHolidayIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.deleteMarketHolidayByAdmin(ctx.user, parsedInput.id);
  });

export const getMarketDashboardSummaryAction = adminAction
  .metadata({ name: "admin.markets.dashboard_summary" })
  .inputSchema(marketDashboardSummarySchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.getMarketDashboardSummaryForAdmin(
      ctx.user,
      parsedInput,
    );
  });
