"use server";

import { revalidatePath } from "next/cache";
import {
  createPayoutMethodSchema,
  initiateAutomaticDepositSchema,
  listTransactionsSchema,
  payoutMethodIdSchema,
  requestManualDepositSchema,
  requestManualWithdrawalSchema,
} from "@repo/transactions/schemas";
import * as transactionsService from "@repo/transactions/server";
import { authedAction } from "@/lib/safe-action.server";

export const getFundsSummaryAction = authedAction
  .metadata({ name: "user.funds.summary" })
  .action(async ({ ctx }) => {
    const [walletAccount, payoutMethods, settings] = await Promise.all([
      transactionsService.getUserWalletAccount(ctx.user.id),
      transactionsService.listUserPayoutMethods(ctx.user),
      transactionsService.getUserFundsSettings(ctx.user.id),
    ]);
    return {
      isAccountActive: walletAccount.isAccountActive,
      walletBalance: walletAccount.walletBalance,
      walletStatus: walletAccount.walletStatus,
      isWithdrawalEnabled: walletAccount.isWithdrawalEnabled,
      hasDeposited: walletAccount.hasDeposited,
      hasPlayedBet: walletAccount.hasPlayedBet,
      payoutMethods,
      settings,
    };
  });

export const listUserTransactionsAction = authedAction
  .metadata({ name: "user.transactions.list" })
  .inputSchema(listTransactionsSchema.omit({ authId: true }))
  .action(async ({ ctx, parsedInput }) => {
    return transactionsService.listUserTransactions(ctx.user, parsedInput);
  });

export const requestManualDepositAction = authedAction
  .metadata({ name: "user.deposit.manual" })
  .inputSchema(requestManualDepositSchema)
  .action(async ({ ctx, parsedInput }) => {
    const [transaction, walletAccount] = await Promise.all([
      transactionsService.requestManualDeposit(ctx.user, parsedInput),
      transactionsService.getUserWalletAccount(ctx.user.id),
    ]);
    revalidatePath("/funds");
    return {
      transaction,
      walletBalance: walletAccount.walletBalance,
      walletStatus: walletAccount.walletStatus,
      isWithdrawalEnabled: walletAccount.isWithdrawalEnabled,
    };
  });

export const initiateAutomaticDepositAction = authedAction
  .metadata({ name: "user.deposit.automatic" })
  .inputSchema(initiateAutomaticDepositSchema)
  .action(async ({ ctx, parsedInput }) => {
    const [transaction, walletAccount] = await Promise.all([
      transactionsService.initiateAutomaticDeposit(ctx.user, parsedInput),
      transactionsService.getUserWalletAccount(ctx.user.id),
    ]);
    revalidatePath("/funds");
    return {
      transaction,
      walletBalance: walletAccount.walletBalance,
      walletStatus: walletAccount.walletStatus,
      isWithdrawalEnabled: walletAccount.isWithdrawalEnabled,
    };
  });

export const requestManualWithdrawalAction = authedAction
  .metadata({ name: "user.withdrawal.manual" })
  .inputSchema(requestManualWithdrawalSchema)
  .action(async ({ ctx, parsedInput }) => {
    const [transaction, walletAccount] = await Promise.all([
      transactionsService.requestManualWithdrawal(ctx.user, parsedInput),
      transactionsService.getUserWalletAccount(ctx.user.id),
    ]);
    revalidatePath("/funds");
    return {
      transaction,
      walletBalance: walletAccount.walletBalance,
      walletStatus: walletAccount.walletStatus,
      isWithdrawalEnabled: walletAccount.isWithdrawalEnabled,
    };
  });

export const createPayoutMethodAction = authedAction
  .metadata({ name: "user.payout_method.create" })
  .inputSchema(createPayoutMethodSchema)
  .action(async ({ ctx, parsedInput }) => {
    return transactionsService.createUserPayoutMethod(ctx.user, parsedInput);
  });

export const deletePayoutMethodAction = authedAction
  .metadata({ name: "user.payout_method.delete" })
  .inputSchema(payoutMethodIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return transactionsService.deleteUserPayoutMethod(ctx.user, parsedInput.id);
  });
