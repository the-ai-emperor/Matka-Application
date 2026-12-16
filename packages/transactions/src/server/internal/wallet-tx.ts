import "server-only";
import { eq } from "drizzle-orm";
import { calculateWalletBalance } from "@repo/auth/lib/wallet";
import { Err } from "@repo/core/errors";
import { walletTable } from "@repo/database/schema/auth/wallet/wallet.table";
import type { DbTransaction } from "@repo/database/server";
import type { TransactionKind, TransactionStatus } from "../../types";

export const walletBreakdownSelect = {
  deposit: walletTable.deposit,
  withdrawal: walletTable.withdrawal,
  bet: walletTable.bet,
  bet_win: walletTable.bet_win,
  bet_refund: walletTable.bet_refund,
  settlement_add: walletTable.settlement_add,
  settlement_subtract: walletTable.settlement_subtract,
  bonus: walletTable.bonus,
  locked_balance: walletTable.locked_balance,
};

/**
 * Computes the net signed wallet balance impact currently represented by a
 * transaction row, matching `trgfn_transactions_sync_wallet`:
 *
 * - Withdrawals deduct via `locked_balance` on `pending` and `withdrawal` on
 *   `success`; `failed` leaves 0 impact.
 * - Bets and `settlement_subtract` deduct only on `success`.
 * - Deposits, bet wins/refunds, bonuses, and `settlement_add` credit only on `success`.
 */
export function getAppliedWalletDelta(
  kind: TransactionKind,
  status: TransactionStatus,
  amount: number,
): number {
  switch (kind) {
    case "withdrawal":
      return status === "pending" || status === "success" ? -amount : 0;
    case "bet":
    case "settlement_subtract":
      return status === "success" ? -amount : 0;
    case "deposit":
    case "bet_win":
    case "bet_refund":
    case "settlement_add":
    case "bonus":
      return status === "success" ? amount : 0;
  }
}

/**
 * Ensures the user's wallet row exists, locks it `FOR UPDATE` inside the
 * active transaction, verifies it is active, and enforces sufficient funds for
 * negative deltas. Wallet column updates are handled by `transactions_sync_wallet_trg`.
 */
export async function lockAndVerifyWalletForDelta(
  tx: DbTransaction,
  authId: string,
  delta: number,
): Promise<number> {
  await tx
    .insert(walletTable)
    .values({
      auth_id: authId,
      status: "active",
    })
    .onConflictDoNothing({ target: walletTable.auth_id });

  const [wallet] = await tx
    .select({
      id: walletTable.id,
      status: walletTable.status,
      ...walletBreakdownSelect,
    })
    .from(walletTable)
    .where(eq(walletTable.auth_id, authId))
    .for("update")
    .limit(1);

  if (!wallet) {
    throw Err.notFound("User wallet not found");
  }

  if (wallet.status !== "active") {
    throw Err.forbidden(
      "User wallet is frozen. Transactions cannot be processed for a frozen wallet.",
    );
  }

  const currentBalance = calculateWalletBalance(wallet);

  if (delta < 0 && currentBalance + delta < 0) {
    throw Err.validation("Insufficient wallet balance");
  }

  return currentBalance;
}

/**
 * Reads the user's wallet breakdown inside the active transaction (e.g., after
 * mutating `transactions` so the trigger update is visible) and returns the
 * calculated balance.
 */
export async function readWalletBalance(
  tx: DbTransaction,
  authId: string,
): Promise<number> {
  const [wallet] = await tx
    .select(walletBreakdownSelect)
    .from(walletTable)
    .where(eq(walletTable.auth_id, authId))
    .limit(1);

  return calculateWalletBalance(wallet);
}
