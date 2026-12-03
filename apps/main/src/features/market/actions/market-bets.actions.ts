"use server";

import { revalidateTag } from "next/cache";
import { listBetsSchema, placeBetsSchema } from "@repo/markets/schemas";
import * as marketsService from "@repo/markets/server";
import { authedAction } from "@/lib/safe-action.server";

export const placeMarketBetsAction = authedAction
  .metadata({ name: "market.bets.place" })
  .inputSchema(placeBetsSchema)
  .action(async ({ ctx, parsedInput }) => {
    const result = await marketsService.placeMarketBets(ctx.user, parsedInput);
    revalidateTag(`user:${ctx.user.id}`, "max");
    return result;
  });

export const listUserBetsAction = authedAction
  .metadata({ name: "market.bets.user_list" })
  .inputSchema(listBetsSchema.omit({ authId: true }))
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.listUserBets(ctx.user, parsedInput);
  });

