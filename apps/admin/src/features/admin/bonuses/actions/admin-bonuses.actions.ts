"use server";

import { revalidateTag } from "next/cache";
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
import { adminAction } from "@/lib/safe-action.server";

export const listAdminBonusesAction = adminAction
  .metadata({ name: "admin.bonuses.list" })
  .action(async ({ ctx }) => {
    return bonusesService.listBonusesForAdmin(ctx.user);
  });

export const getAdminBonusStatsAction = adminAction
  .metadata({ name: "admin.bonuses.stats" })
  .inputSchema(adminBonusStatsSchema)
  .action(async ({ ctx, parsedInput }) => {
    return bonusesService.getAdminBonusStats(ctx.user, parsedInput);
  });

export const getAdminBonusByIdAction = adminAction
  .metadata({ name: "admin.bonuses.by_id" })
  .inputSchema(bonusIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return bonusesService.getBonusByIdForAdmin(ctx.user, parsedInput.id);
  });

export const listBonusClaimsAction = adminAction
  .metadata({ name: "admin.bonuses.claims.list" })
  .inputSchema(listBonusClaimsSchema)
  .action(async ({ ctx, parsedInput }) => {
    return bonusesService.listBonusClaimsForAdmin(ctx.user, parsedInput);
  });

export const createBonusAction = adminAction
  .metadata({ name: "admin.bonuses.create" })
  .inputSchema(createBonusSchema)
  .action(async ({ ctx, parsedInput }) => {
    const res = await bonusesService.createBonusByAdmin(ctx.user, parsedInput);
    revalidateTag("bonuses", "max");
    return res;
  });

export const updateBonusAction = adminAction
  .metadata({ name: "admin.bonuses.update" })
  .inputSchema(updateBonusSchema)
  .action(async ({ ctx, parsedInput }) => {
    const res = await bonusesService.updateBonusByAdmin(ctx.user, parsedInput);
    revalidateTag("bonuses", "max");
    return res;
  });

export const toggleBonusActiveAction = adminAction
  .metadata({ name: "admin.bonuses.toggle_active" })
  .inputSchema(toggleBonusActiveSchema)
  .action(async ({ ctx, parsedInput }) => {
    const res = await bonusesService.toggleBonusActiveByAdmin(
      ctx.user,
      parsedInput,
    );
    revalidateTag("bonuses", "max");
    return res;
  });

export const toggleBonusFeaturedAction = adminAction
  .metadata({ name: "admin.bonuses.toggle_featured" })
  .inputSchema(toggleBonusFeaturedSchema)
  .action(async ({ ctx, parsedInput }) => {
    const res = await bonusesService.toggleBonusFeaturedByAdmin(
      ctx.user,
      parsedInput,
    );
    revalidateTag("bonuses", "max");
    return res;
  });

export const deleteBonusAction = adminAction
  .metadata({ name: "admin.bonuses.delete" })
  .inputSchema(bonusIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    const res = await bonusesService.deleteBonusByAdmin(
      ctx.user,
      parsedInput.id,
    );
    revalidateTag("bonuses", "max");
    return res;
  });
