import "server-only";
import { eq } from "drizzle-orm";
import { calculateWalletBalance } from "@repo/auth/lib/wallet";
import { Err } from "@repo/core/errors";
import { walletTable } from "@repo/database/schema/auth/wallet/wallet.table";
import { mapDbError, type DbTransaction } from "@repo/database/server";

const walletBreakdownSelect = {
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
 * Translates mapped PostgreSQL constraint/trigger errors into structured
 * `AppError` instances while preserving non-DB domain errors verbatim.
 */
export function rethrowMappedDbError(err: unknown): never {
  const mapped = mapDbError(err);
  if (mapped.mapped) {
    if (mapped.kind === "conflict") {
      throw Err.conflict(mapped.code);
    }
    if (mapped.kind === "validation") {
      throw Err.validation(mapped.code);
    }
    if (mapped.kind === "forbidden") {
      throw Err.forbidden(mapped.code);
    }
    if (mapped.kind === "not_found") {
      throw Err.notFound(mapped.code);
    }
  }
  throw err;
}

/**
 * Ensures the user's wallet row exists, locks it `FOR UPDATE` inside the
 * active transaction, verifies it is active, and enforces sufficient funds for
 * negative deltas. Wallet column updates are handled by `transactions_sync_wallet_trg`.
 */
export async function lockAndVerifyBetWalletDelta(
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
      "User wallet is frozen. Betting is disabled for a frozen wallet.",
    );
  }

  const currentBalance = calculateWalletBalance(wallet);

  if (delta < 0 && currentBalance + delta < 0) {
    throw Err.validation(
      `Insufficient wallet balance. Available: ₹${currentBalance.toLocaleString("en-IN")}, Required: ₹${Math.abs(delta).toLocaleString("en-IN")}`,
    );
  }

  return currentBalance;
}

/**
 * Reads the user's wallet breakdown inside the active transaction (e.g., after
 * inserting bet transactions so the trigger update is visible) and returns
 * the calculated balance.
 */
export async function readBetWalletBalance(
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
