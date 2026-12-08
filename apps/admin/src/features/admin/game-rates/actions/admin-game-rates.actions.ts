"use server";

import {
  createGameRateSchema,
  gameRateIdSchema,
  listGameRatesSchema,
  updateGameRateSchema,
} from "@repo/markets/schemas";
import * as marketsService from "@repo/markets/server";
import { adminAction } from "@/lib/safe-action.server";

export const listGameRatesAction = adminAction
  .metadata({ name: "admin.game-rates.list" })
  .inputSchema(listGameRatesSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.listGameRatesForAdmin(ctx.user, parsedInput);
  });

export const getGameRateDetailsAction = adminAction
  .metadata({ name: "admin.game-rates.get" })
  .inputSchema(gameRateIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.getGameRateByIdForAdmin(ctx.user, parsedInput.id);
  });

export const createGameRateAction = adminAction
  .metadata({ name: "admin.game-rates.create" })
  .inputSchema(createGameRateSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.createGameRateByAdmin(ctx.user, parsedInput);
  });

export const updateGameRateAction = adminAction
  .metadata({ name: "admin.game-rates.update" })
  .inputSchema(updateGameRateSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.updateGameRateByAdmin(ctx.user, parsedInput);
  });

export const deleteGameRateAction = adminAction
  .metadata({ name: "admin.game-rates.delete" })
  .inputSchema(gameRateIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.deleteGameRateByAdmin(ctx.user, parsedInput.id);
  });
