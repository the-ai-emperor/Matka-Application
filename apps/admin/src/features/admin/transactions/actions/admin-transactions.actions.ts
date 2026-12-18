"use server";

import { revalidatePath } from "next/cache";
import {
  adminWalletAdjustmentSchema,
  listTransactionsSchema,
  transactionIdSchema,
  transactionStatsParamsSchema,
  updateTransactionDetailsSchema,
  updateTransactionStatusSchema,
} from "@repo/transactions/schemas";
import * as transactionsService from "@repo/transactions/server";
import { adminAction } from "@/lib/safe-action.server";

export const listTransactionsAction = adminAction
  .metadata({ name: "admin.transactions.list" })
  .inputSchema(listTransactionsSchema)
  .action(async ({ ctx, parsedInput }) => {
    return transactionsService.listTransactionsForAdmin(ctx.user, parsedInput);
  });

export const getTransactionStatsAction = adminAction
  .metadata({ name: "admin.transactions.stats" })
  .inputSchema(transactionStatsParamsSchema)
  .action(async ({ ctx, parsedInput }) => {
    return transactionsService.getTransactionStatsForAdmin(
      ctx.user,
      parsedInput,
    );
  });

export const getTransactionDetailAction = adminAction
  .metadata({ name: "admin.transactions.detail" })
  .inputSchema(transactionIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return transactionsService.getTransactionByIdForAdmin(
      ctx.user,
      parsedInput.id,
    );
  });

export const updateTransactionStatusAction = adminAction
  .metadata({ name: "admin.transactions.update_status" })
  .inputSchema(updateTransactionStatusSchema)
  .action(async ({ ctx, parsedInput }) => {
    const res = await transactionsService.updateTransactionStatusByAdmin(
      ctx.user,
      parsedInput,
    );
    revalidatePath("/");
    revalidatePath("/transactions");
    return res;
  });

export const updateTransactionDetailsAction = adminAction
  .metadata({ name: "admin.transactions.update" })
  .inputSchema(updateTransactionDetailsSchema)
  .action(async ({ ctx, parsedInput }) => {
    const res = await transactionsService.updateTransactionDetailsByAdmin(
      ctx.user,
      parsedInput,
    );
    revalidatePath("/");
    revalidatePath("/transactions");
    return res;
  });

export const deleteTransactionAction = adminAction
  .metadata({ name: "admin.transactions.delete" })
  .inputSchema(transactionIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    const res = await transactionsService.deleteTransactionByAdmin(
      ctx.user,
      parsedInput.id,
    );
    revalidatePath("/");
    revalidatePath("/transactions");
    return res;
  });

export const adjustUserWalletFundsAction = adminAction
  .metadata({ name: "admin.transactions.adjust_wallet_funds" })
  .inputSchema(adminWalletAdjustmentSchema)
  .action(async ({ ctx, parsedInput }) => {
    const res = await transactionsService.adjustUserWalletByAdmin(
      ctx.user,
      parsedInput,
    );
    revalidatePath("/");
    revalidatePath("/transactions");
    return res;
  });
