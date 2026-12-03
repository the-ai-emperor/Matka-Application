import "server-only";
import { eq, sql } from "drizzle-orm";
import { Err } from "@repo/core/errors";
import { walletTable } from "@repo/database/schema/auth/wallet/wallet.table";
import type { DbTransaction } from "@repo/database/server";

/**
 * Ensures the user's wallet row exists, locks it `FOR UPDATE` inside the
 * active transaction, verifies it is active, enforces sufficient funds for
 * negative deltas, and applies `delta` atomically. Returns the new balance.
 */
export async function lockAndApplyBetWalletDelta(
  tx: DbTransaction,
  authId: string,
  delta: number,
): Promise<number> {
  await tx
    .insert(walletTable)
    .values({
      auth_id: authId,
      status: "active",
      balance: 0,
    })
    .onConflictDoNothing({ target: walletTable.auth_id });

  const [wallet] = await tx
    .select({
      id: walletTable.id,
      status: walletTable.status,
      balance: walletTable.balance,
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

  const currentBalance = Number(wallet.balance);
  const nextBalance = currentBalance + delta;

  if (nextBalance < 0) {
    throw Err.validation(
      `Insufficient wallet balance. Available: ₹${currentBalance.toLocaleString("en-IN")}, Required: ₹${Math.abs(delta).toLocaleString("en-IN")}`,
    );
  }

  if (delta === 0) {
    return currentBalance;
  }

  const [updated] = await tx
    .update(walletTable)
    .set({
      balance: sql`${walletTable.balance} + ${delta}`,
    })
    .where(eq(walletTable.id, wallet.id))
    .returning({ balance: walletTable.balance });

  if (!updated) {
    throw Err.internal("Failed to update wallet balance");
  }

  return Number(updated.balance);
}

