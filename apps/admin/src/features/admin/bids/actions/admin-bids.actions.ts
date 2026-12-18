"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import {
  betIdSchema,
  bidsOverviewSchema,
  listBetsSchema,
  updateBetSchema,
} from "@repo/markets/schemas";
import * as marketsService from "@repo/markets/server";
import { adminAction } from "@/lib/safe-action.server";

export const listAdminBetsAction = adminAction
  .metadata({ name: "admin.bids.list" })
  .inputSchema(listBetsSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.listBetsForAdmin(ctx.user, parsedInput);
  });

export const getAdminBidsOverviewAction = adminAction
  .metadata({ name: "admin.bids.overview" })
  .inputSchema(bidsOverviewSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.getAdminBidsOverview(ctx.user, parsedInput);
  });

export const getAdminBetByIdAction = adminAction
  .metadata({ name: "admin.bids.get_by_id" })
  .inputSchema(betIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.getBetByIdForAdmin(ctx.user, parsedInput.id);
  });

export const updateAdminBetAction = adminAction
  .metadata({ name: "admin.bids.update" })
  .inputSchema(updateBetSchema)
  .action(async ({ ctx, parsedInput }) => {
    const updated = await marketsService.updateBetByAdmin(
      ctx.user,
      parsedInput,
    );
    revalidateTag(`user:${updated.authId}`, "max");
    revalidatePath("/");
    revalidatePath("/bids");
    return updated;
  });

export const deleteAdminBetAction = adminAction
  .metadata({ name: "admin.bids.delete" })
  .inputSchema(betIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    const res = await marketsService.deleteBetByAdmin(ctx.user, parsedInput.id);
    revalidatePath("/");
    revalidatePath("/bids");
    return res;
  });
