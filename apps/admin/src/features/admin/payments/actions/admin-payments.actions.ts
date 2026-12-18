"use server";

import {
  listPaymentsSchema,
  paymentIdSchema,
  paymentStatsParamsSchema,
} from "@repo/transactions/schemas";
import * as transactionsService from "@repo/transactions/server";
import { adminAction } from "@/lib/safe-action.server";

export const listPaymentsAction = adminAction
  .metadata({ name: "admin.payments.list" })
  .inputSchema(listPaymentsSchema)
  .action(async ({ ctx, parsedInput }) => {
    return transactionsService.listPaymentsForAdmin(ctx.user, parsedInput);
  });

export const getPaymentStatsAction = adminAction
  .metadata({ name: "admin.payments.stats" })
  .inputSchema(paymentStatsParamsSchema)
  .action(async ({ ctx, parsedInput }) => {
    return transactionsService.getPaymentStatsForAdmin(ctx.user, parsedInput);
  });

export const getPaymentDetailAction = adminAction
  .metadata({ name: "admin.payments.detail" })
  .inputSchema(paymentIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return transactionsService.getPaymentByIdForAdmin(ctx.user, parsedInput.id);
  });

export const verifyPaymentStatusAction = adminAction
  .metadata({ name: "admin.payments.verify" })
  .inputSchema(paymentIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return transactionsService.verifyPaymentByAdmin(ctx.user, parsedInput.id);
  });

export const cancelPaymentAction = adminAction
  .metadata({ name: "admin.payments.cancel" })
  .inputSchema(paymentIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return transactionsService.cancelPaymentByAdmin(ctx.user, parsedInput.id);
  });
