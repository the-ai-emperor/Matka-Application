import { Hono } from "hono";
import {
  createPayoutMethodSchema,
  initiateAutomaticDepositSchema,
  listTransactionsSchema,
  payoutMethodIdSchema,
  requestManualDepositSchema,
  requestManualWithdrawalSchema,
} from "@repo/transactions/schemas";
import * as transactionsService from "@repo/transactions/server";
import { ok, parseJsonBody } from "../../lib/http";
import type { AppEnv } from "../../lib/types";
import { requireUser } from "../../middleware/auth";

export const fundsV1Routes = new Hono<AppEnv>();

fundsV1Routes.use("*", requireUser);

const listUserTxInputSchema = listTransactionsSchema.omit({ authId: true });

fundsV1Routes.get("/initial", async (c) => {
  const user = c.get("user")!;
  const initial = await transactionsService.getUserFundsInitialData(user);
  return ok(c, initial);
});

fundsV1Routes.get("/summary", async (c) => {
  const user = c.get("user")!;
  const [walletAccount, payoutMethods, settings] = await Promise.all([
    transactionsService.getUserWalletAccount(user.id),
    transactionsService.listUserPayoutMethods(user),
    transactionsService.getUserFundsSettings(user.id),
  ]);
  return ok(c, {
    isAccountActive: walletAccount.isAccountActive,
    walletBalance: walletAccount.walletBalance,
    walletStatus: walletAccount.walletStatus,
    isWithdrawalEnabled: walletAccount.isWithdrawalEnabled,
    hasDeposited: walletAccount.hasDeposited,
    hasPlayedBet: walletAccount.hasPlayedBet,
    payoutMethods,
    settings,
  });
});

fundsV1Routes.post("/transactions/list", async (c) => {
  const user = c.get("user")!;
  const body = await parseJsonBody(c, listUserTxInputSchema);
  const result = await transactionsService.listUserTransactions(user, body);
  return ok(c, result);
});

fundsV1Routes.post("/deposits/manual", async (c) => {
  const user = c.get("user")!;
  const body = await parseJsonBody(c, requestManualDepositSchema);
  const [transaction, walletAccount] = await Promise.all([
    transactionsService.requestManualDeposit(user, body),
    transactionsService.getUserWalletAccount(user.id),
  ]);
  return ok(
    c,
    {
      transaction,
      walletBalance: walletAccount.walletBalance,
      walletStatus: walletAccount.walletStatus,
      isWithdrawalEnabled: walletAccount.isWithdrawalEnabled,
    },
    { status: 201 },
  );
});

fundsV1Routes.post("/deposits/automatic", async (c) => {
  const user = c.get("user")!;
  const body = await parseJsonBody(c, initiateAutomaticDepositSchema);
  const [transaction, walletAccount] = await Promise.all([
    transactionsService.initiateAutomaticDeposit(user, body),
    transactionsService.getUserWalletAccount(user.id),
  ]);
  return ok(
    c,
    {
      transaction,
      walletBalance: walletAccount.walletBalance,
      walletStatus: walletAccount.walletStatus,
      isWithdrawalEnabled: walletAccount.isWithdrawalEnabled,
    },
    { status: 201 },
  );
});

fundsV1Routes.post("/withdrawals", async (c) => {
  const user = c.get("user")!;
  const body = await parseJsonBody(c, requestManualWithdrawalSchema);
  const [transaction, walletAccount] = await Promise.all([
    transactionsService.requestManualWithdrawal(user, body),
    transactionsService.getUserWalletAccount(user.id),
  ]);
  return ok(
    c,
    {
      transaction,
      walletBalance: walletAccount.walletBalance,
      walletStatus: walletAccount.walletStatus,
      isWithdrawalEnabled: walletAccount.isWithdrawalEnabled,
    },
    { status: 201 },
  );
});

fundsV1Routes.post("/payout-methods", async (c) => {
  const user = c.get("user")!;
  const body = await parseJsonBody(c, createPayoutMethodSchema);
  const created = await transactionsService.createUserPayoutMethod(user, body);
  return ok(c, created, { status: 201 });
});

fundsV1Routes.delete("/payout-methods/:id", async (c) => {
  const user = c.get("user")!;
  const { id } = payoutMethodIdSchema.parse({ id: c.req.param("id") });
  const result = await transactionsService.deleteUserPayoutMethod(user, id);
  return ok(c, result);
});
