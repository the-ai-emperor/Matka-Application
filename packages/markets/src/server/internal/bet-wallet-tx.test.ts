import assert from "node:assert/strict";
import test from "node:test";
import { walletTable } from "@repo/database/schema/auth/wallet/wallet.table";
import { transactionsTable } from "@repo/database/schema/transactions/transactions/transactions.table";
import { deleteBetWinTransactionsForBetsInTx } from "./bet-wallet-tx";

test("deleteBetWinTransactionsForBetsInTx locks wallets in sorted order before deleting bet_win transactions", async () => {
  const events: string[] = [];

  const mockTx = {
    select() {
      return {
        from(table: unknown) {
          if (table === transactionsTable) {
            return {
              where() {
                return {
                  async for(mode: string) {
                    events.push(`select:transactions:${mode}`);
                    return [
                      { id: "tx-1", auth_id: "user-b" },
                      { id: "tx-2", auth_id: "user-a" },
                      { id: "tx-3", auth_id: "user-b" },
                    ];
                  },
                };
              },
            };
          }

          if (table === walletTable) {
            return {
              where() {
                return {
                  orderBy() {
                    return {
                      async for(mode: string) {
                        events.push(`lock:wallet:${mode}`);
                        return [{ id: "w-a" }, { id: "w-b" }];
                      },
                    };
                  },
                };
              },
            };
          }

          throw new Error("Unexpected table");
        },
      };
    },
    delete(table: unknown) {
      assert.equal(table, transactionsTable);
      return {
        where() {
          return {
            async returning() {
              events.push("delete:transactions");
              return [{ id: "tx-1" }, { id: "tx-2" }, { id: "tx-3" }];
            },
          };
        },
      };
    },
  };

  const result = await deleteBetWinTransactionsForBetsInTx(
    mockTx as unknown as Parameters<
      typeof deleteBetWinTransactionsForBetsInTx
    >[0],
    ["bet-1", "bet-2"],
  );

  assert.deepEqual(events, [
    "select:transactions:update",
    "lock:wallet:update",
    "delete:transactions",
  ]);
  assert.deepEqual(result, {
    revertedTransactionsCount: 3,
    deductedUsersCount: 2,
  });
});

