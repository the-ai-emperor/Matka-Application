-- DESTRUCTIVE: replaces wallet.balance with per-transaction-kind sum columns and locked_balance
ALTER TABLE "wallet" ADD COLUMN "deposit" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "wallet" ADD COLUMN "withdrawal" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "wallet" ADD COLUMN "bet" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "wallet" ADD COLUMN "bet_win" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "wallet" ADD COLUMN "bet_refund" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "wallet" ADD COLUMN "settlement_add" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "wallet" ADD COLUMN "settlement_subtract" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "wallet" ADD COLUMN "bonus" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "wallet" ADD COLUMN "locked_balance" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "wallet" ADD CONSTRAINT "wallet_deposit_non_negative_ck" CHECK ("deposit" >= 0);--> statement-breakpoint
ALTER TABLE "wallet" ADD CONSTRAINT "wallet_withdrawal_non_negative_ck" CHECK ("withdrawal" >= 0);--> statement-breakpoint
ALTER TABLE "wallet" ADD CONSTRAINT "wallet_bet_non_negative_ck" CHECK ("bet" >= 0);--> statement-breakpoint
ALTER TABLE "wallet" ADD CONSTRAINT "wallet_bet_win_non_negative_ck" CHECK ("bet_win" >= 0);--> statement-breakpoint
ALTER TABLE "wallet" ADD CONSTRAINT "wallet_bet_refund_non_negative_ck" CHECK ("bet_refund" >= 0);--> statement-breakpoint
ALTER TABLE "wallet" ADD CONSTRAINT "wallet_settlement_add_non_negative_ck" CHECK ("settlement_add" >= 0);--> statement-breakpoint
ALTER TABLE "wallet" ADD CONSTRAINT "wallet_settlement_subtract_non_negative_ck" CHECK ("settlement_subtract" >= 0);--> statement-breakpoint
ALTER TABLE "wallet" ADD CONSTRAINT "wallet_bonus_non_negative_ck" CHECK ("bonus" >= 0);--> statement-breakpoint
ALTER TABLE "wallet" ADD CONSTRAINT "wallet_locked_balance_non_negative_ck" CHECK ("locked_balance" >= 0);--> statement-breakpoint
INSERT INTO "wallet" ("auth_id")
SELECT DISTINCT "auth_id"
FROM "transactions"
ON CONFLICT ("auth_id") DO NOTHING;--> statement-breakpoint
WITH "tx_summary" AS (
	SELECT
		"auth_id",
		COALESCE(SUM("amount") FILTER (WHERE "status" = 'success' AND "kind" = 'deposit'), 0) AS "deposit",
		COALESCE(SUM("amount") FILTER (WHERE "status" = 'success' AND "kind" = 'withdrawal'), 0) AS "withdrawal",
		COALESCE(SUM("amount") FILTER (WHERE "status" = 'success' AND "kind" = 'bet'), 0) AS "bet",
		COALESCE(SUM("amount") FILTER (WHERE "status" = 'success' AND "kind" = 'bet_win'), 0) AS "bet_win",
		COALESCE(SUM("amount") FILTER (WHERE "status" = 'success' AND "kind" = 'bet_refund'), 0) AS "bet_refund",
		COALESCE(SUM("amount") FILTER (WHERE "status" = 'success' AND "kind" = 'settlement_add'), 0) AS "settlement_add",
		COALESCE(SUM("amount") FILTER (WHERE "status" = 'success' AND "kind" = 'settlement_subtract'), 0) AS "settlement_subtract",
		COALESCE(SUM("amount") FILTER (WHERE "status" = 'success' AND "kind" = 'bonus'), 0) AS "bonus",
		COALESCE(SUM("amount") FILTER (WHERE "status" = 'pending' AND "kind" = 'withdrawal'), 0) AS "locked_balance"
	FROM "transactions"
	GROUP BY "auth_id"
)
UPDATE "wallet" AS "w"
SET
	"deposit" = "ts"."deposit",
	"withdrawal" = "ts"."withdrawal",
	"bet" = "ts"."bet",
	"bet_win" = "ts"."bet_win",
	"bet_refund" = "ts"."bet_refund",
	"settlement_add" = "ts"."settlement_add",
	"settlement_subtract" = "ts"."settlement_subtract",
	"bonus" = "ts"."bonus",
	"locked_balance" = "ts"."locked_balance",
	"updated_at" = now()
FROM "tx_summary" AS "ts"
WHERE "w"."auth_id" = "ts"."auth_id";--> statement-breakpoint
ALTER TABLE "wallet" DROP CONSTRAINT "wallet_balance_non_negative_ck";--> statement-breakpoint
ALTER TABLE "wallet" DROP COLUMN "balance";
