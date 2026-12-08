CREATE TYPE "bonus_kind" AS ENUM('welcome', 'referral', 'referred', 'first_bet', 'first_deposit', 'min_bet_amount', 'min_deposit_amount');--> statement-breakpoint
CREATE TABLE "bonus_claims" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"bonus_id" uuid NOT NULL,
	"auth_id" uuid NOT NULL,
	"transaction_id" uuid,
	"amount" bigint NOT NULL,
	"ref_id" text DEFAULT '' NOT NULL,
	"metadata" jsonb DEFAULT '{}' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bonus_claims_amount_positive_ck" CHECK ("amount" > 0)
);
--> statement-breakpoint
CREATE TABLE "bonuses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"kind" "bonus_kind" NOT NULL,
	"name" text NOT NULL,
	"about" text DEFAULT '' NOT NULL,
	"valid_from" timestamp with time zone DEFAULT now() NOT NULL,
	"valid_till" timestamp with time zone,
	"is_active" boolean DEFAULT true NOT NULL,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"bonus_amount" bigint DEFAULT 0 NOT NULL,
	"min_trigger_amount" bigint DEFAULT 0 NOT NULL,
	"show_at" text[] DEFAULT '{}'::text[] NOT NULL,
	"claim_limit" integer,
	"market_id" uuid,
	"metadata" jsonb DEFAULT '{}' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bonuses_bonus_amount_non_neg_ck" CHECK ("bonus_amount" >= 0),
	CONSTRAINT "bonuses_min_trigger_non_neg_ck" CHECK ("min_trigger_amount" >= 0),
	CONSTRAINT "bonuses_claim_limit_positive_ck" CHECK ("claim_limit" IS NULL OR "claim_limit" >= 1)
);
--> statement-breakpoint
CREATE INDEX "bonus_claims_auth_bonus_idx" ON "bonus_claims" ("auth_id","bonus_id");--> statement-breakpoint
CREATE INDEX "bonus_claims_bonus_id_idx" ON "bonus_claims" ("bonus_id");--> statement-breakpoint
CREATE INDEX "bonus_claims_transaction_id_idx" ON "bonus_claims" ("transaction_id");--> statement-breakpoint
CREATE INDEX "bonus_claims_created_at_idx" ON "bonus_claims" ("created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "bonus_claims_bonus_auth_ref_uq" ON "bonus_claims" ("bonus_id","auth_id","ref_id") WHERE "ref_id" <> '';--> statement-breakpoint
CREATE INDEX "bonuses_is_deleted_idx" ON "bonuses" ("is_deleted");--> statement-breakpoint
CREATE INDEX "bonuses_active_window_idx" ON "bonuses" ("is_active","valid_from","valid_till");--> statement-breakpoint
CREATE INDEX "bonuses_kind_idx" ON "bonuses" ("kind");--> statement-breakpoint
CREATE INDEX "bonuses_market_id_idx" ON "bonuses" ("market_id");--> statement-breakpoint
CREATE INDEX "bonuses_created_at_idx" ON "bonuses" ("created_at" DESC NULLS LAST);--> statement-breakpoint
ALTER TABLE "bonus_claims" ADD CONSTRAINT "bonus_claims_bonus_id_bonuses_id_fkey" FOREIGN KEY ("bonus_id") REFERENCES "bonuses"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "bonus_claims" ADD CONSTRAINT "bonus_claims_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "bonus_claims" ADD CONSTRAINT "bonus_claims_transaction_id_transactions_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "bonuses" ADD CONSTRAINT "bonuses_market_id_markets_id_fkey" FOREIGN KEY ("market_id") REFERENCES "markets"("id") ON DELETE SET NULL;