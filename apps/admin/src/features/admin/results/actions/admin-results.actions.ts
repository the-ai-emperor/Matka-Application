"use server";

import { revalidateTag } from "next/cache";
import {
  declareMarketResultSchema,
  deleteMarketResultSchema,
  previewMarketResultSchema,
  resultByDateSchema,
  resultDetailsSchema,
  resultForMarketSchema,
  resultIdSchema,
} from "@repo/markets/schemas";
import * as marketsService from "@repo/markets/server";
import { adminAction } from "@/lib/safe-action.server";

export const getResultsByDateAction = adminAction
  .metadata({ name: "admin.results.by_date" })
  .inputSchema(resultByDateSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.getResultsByDate(ctx.user, parsedInput.resultDate);
  });

export const getResultForMarketAction = adminAction
  .metadata({ name: "admin.results.for_market" })
  .inputSchema(resultForMarketSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.getResultForMarket(
      ctx.user,
      parsedInput.marketId,
      parsedInput.resultDate,
    );
  });

export const getResultByIdAction = adminAction
  .metadata({ name: "admin.results.by_id" })
  .inputSchema(resultIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.getResultById(ctx.user, parsedInput.resultId);
  });

export const getResultsListDateSummaryAction = adminAction
  .metadata({ name: "admin.results.list_summary" })
  .inputSchema(resultByDateSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.getResultsListDateSummary(
      ctx.user,
      parsedInput.resultDate,
    );
  });

export const previewMarketResultAction = adminAction
  .metadata({ name: "admin.results.preview" })
  .inputSchema(previewMarketResultSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.previewMarketResult(ctx.user, parsedInput);
  });

export const getResultDetailsAction = adminAction
  .metadata({ name: "admin.results.details" })
  .inputSchema(resultDetailsSchema)
  .action(async ({ ctx, parsedInput }) => {
    return marketsService.getResultDetailsForAdmin(ctx.user, parsedInput);
  });

export const declareMarketResultAction = adminAction
  .metadata({ name: "admin.results.declare" })
  .inputSchema(declareMarketResultSchema)
  .action(async ({ ctx, parsedInput }) => {
    const response = await marketsService.declareMarketResult(
      ctx.user,
      parsedInput,
    );
    revalidateTag("markets", "max");
    return response;
  });

export const deleteMarketResultAction = adminAction
  .metadata({ name: "admin.results.delete" })
  .inputSchema(deleteMarketResultSchema)
  .action(async ({ ctx, parsedInput }) => {
    const response = await marketsService.deleteMarketResult(
      ctx.user,
      parsedInput.resultId,
    );
    revalidateTag("markets", "max");
    return response;
  });
