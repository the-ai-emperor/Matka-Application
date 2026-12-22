CREATE TYPE "bonus_kind" AS ENUM('welcome', 'referral', 'referred', 'first_bet', 'first_deposit', 'min_bet_amount', 'min_deposit_amount');--> statement-breakpoint
CREATE TYPE "game_type" AS ENUM('single_ank', 'jodi', 'single_panna', 'double_panna', 'triple_panna', 'half_sangam', 'full_sangam');--> statement-breakpoint
CREATE TYPE "otp_purpose" AS ENUM('user_verification', 'password_reset');--> statement-breakpoint
CREATE TYPE "payment_status" AS ENUM('pending', 'captured', 'failed', 'expired');--> statement-breakpoint
CREATE TYPE "payout_method_type" AS ENUM('upi', 'bank', 'phone');--> statement-breakpoint
CREATE TYPE "referral_status" AS ENUM('registered', 'active', 'success');--> statement-breakpoint
CREATE TYPE "transaction_kind" AS ENUM('deposit', 'withdrawal', 'bet', 'bet_win', 'bet_refund', 'settlement_add', 'settlement_subtract', 'bonus');--> statement-breakpoint
CREATE TYPE "transaction_status" AS ENUM('pending', 'success', 'failed');--> statement-breakpoint
CREATE TYPE "user_type" AS ENUM('user', 'demo');--> statement-breakpoint
CREATE TYPE "wallet_status" AS ENUM('active', 'inactive', 'frozen');--> statement-breakpoint
CREATE TYPE "winning_status" AS ENUM('pending', 'win', 'lost', 'refunded', 'cancelled');--> statement-breakpoint
CREATE TABLE "auth_otps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"phone" varchar(10) NOT NULL,
	"purpose" "otp_purpose" NOT NULL,
	"code_hash" text NOT NULL,
	"expires_at" timestamp with time zone DEFAULT now() + interval '15 minutes' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "auth_otps_phone_ck" CHECK ("phone" ~ '^[0-9]{10}$')
);
--> statement-breakpoint
CREATE TABLE "auth" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"phone" varchar(10) NOT NULL CONSTRAINT "auth_phone_uq" UNIQUE,
	"pin" text NOT NULL,
	"user_type" "user_type" DEFAULT 'user'::"user_type" NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"is_verified" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "auth_phone_ck" CHECK ("phone" ~ '^[0-9]{10}$')
);
--> statement-breakpoint
CREATE TABLE "wallet" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"auth_id" uuid NOT NULL CONSTRAINT "wallet_auth_id_uq" UNIQUE,
	"status" "wallet_status" DEFAULT 'active'::"wallet_status" NOT NULL,
	"is_withdrawal_enabled" boolean DEFAULT true NOT NULL,
	"deposit" bigint DEFAULT 0 NOT NULL,
	"withdrawal" bigint DEFAULT 0 NOT NULL,
	"bet" bigint DEFAULT 0 NOT NULL,
	"bet_win" bigint DEFAULT 0 NOT NULL,
	"bet_refund" bigint DEFAULT 0 NOT NULL,
	"settlement_add" bigint DEFAULT 0 NOT NULL,
	"settlement_subtract" bigint DEFAULT 0 NOT NULL,
	"bonus" bigint DEFAULT 0 NOT NULL,
	"locked_balance" bigint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "wallet_deposit_non_negative_ck" CHECK ("deposit" >= 0),
	CONSTRAINT "wallet_withdrawal_non_negative_ck" CHECK ("withdrawal" >= 0),
	CONSTRAINT "wallet_bet_non_negative_ck" CHECK ("bet" >= 0),
	CONSTRAINT "wallet_bet_win_non_negative_ck" CHECK ("bet_win" >= 0),
	CONSTRAINT "wallet_bet_refund_non_negative_ck" CHECK ("bet_refund" >= 0),
	CONSTRAINT "wallet_settlement_add_non_negative_ck" CHECK ("settlement_add" >= 0),
	CONSTRAINT "wallet_settlement_subtract_non_negative_ck" CHECK ("settlement_subtract" >= 0),
	CONSTRAINT "wallet_bonus_non_negative_ck" CHECK ("bonus" >= 0),
	CONSTRAINT "wallet_locked_balance_non_negative_ck" CHECK ("locked_balance" >= 0)
);
--> statement-breakpoint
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
CREATE TABLE "game_rates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"market_id" uuid,
	"game_type" "game_type" NOT NULL,
	"base_value" integer DEFAULT 1 NOT NULL,
	"rate_value" integer NOT NULL,
	"is_featured" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "market_bets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"auth_id" uuid NOT NULL,
	"market_id" uuid NOT NULL,
	"game_type" "game_type" NOT NULL,
	"session" text,
	"primary_option" text NOT NULL,
	"secondary_option" text,
	"amount" bigint NOT NULL,
	"rate_multiplier" double precision NOT NULL,
	"potential_payout" bigint NOT NULL,
	"win_status" "winning_status" DEFAULT 'pending'::"winning_status" NOT NULL,
	"win_amount" bigint DEFAULT 0 NOT NULL,
	"bet_date" date DEFAULT (timezone('Asia/Kolkata', now())) NOT NULL,
	"result_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "market_bets_amount_positive_ck" CHECK ("amount" > 0),
	CONSTRAINT "market_bets_win_amount_non_negative_ck" CHECK ("win_amount" >= 0),
	CONSTRAINT "market_bets_session_ck" CHECK ("session" IS NULL OR "session" IN ('open', 'close'))
);
--> statement-breakpoint
CREATE TABLE "market_holidays" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"market_id" uuid NOT NULL,
	"date" date NOT NULL,
	"reason" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "market_results" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"market_id" uuid NOT NULL,
	"result_date" date DEFAULT (timezone('Asia/Kolkata', now())) NOT NULL,
	"open_panna" text,
	"close_panna" text,
	"open_digit" text,
	"close_digit" text,
	"jodi" text,
	"half_result_at" timestamp with time zone,
	"full_result_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "market_results_market_id_result_date_uq" UNIQUE("market_id","result_date")
);
--> statement-breakpoint
CREATE TABLE "markets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"opening_time" time NOT NULL,
	"closing_time" time NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"is_holiday" boolean DEFAULT false NOT NULL,
	"weekly_holidays" text[] DEFAULT '{}'::text[] NOT NULL,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "referrals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"referrer_id" uuid NOT NULL,
	"referred_auth_id" uuid NOT NULL CONSTRAINT "referrals_referred_auth_id_uq" UNIQUE,
	"referral_code" text NOT NULL,
	"status" "referral_status" DEFAULT 'registered'::"referral_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "referrals_no_self_referral_ck" CHECK ("referrer_id" <> "referred_auth_id")
);
--> statement-breakpoint
CREATE TABLE "user_referral_codes" (
	"auth_id" uuid PRIMARY KEY,
	"code" text NOT NULL CONSTRAINT "user_referral_codes_code_uq" UNIQUE,
	"total_referrals" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app_settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"setting_slug" text NOT NULL,
	"label" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"value" text NOT NULL,
	"value_type" text DEFAULT 'string' NOT NULL,
	"category" text DEFAULT 'general' NOT NULL,
	"is_public" boolean DEFAULT true NOT NULL,
	"is_bookmarked" boolean DEFAULT false NOT NULL,
	"auth_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"auth_id" uuid NOT NULL,
	"transaction_id" uuid,
	"gateway_order_id" text,
	"link_token" text,
	"payment_url" text,
	"provider" text,
	"merchant_account_id" text,
	"account_label" text,
	"template" text,
	"amount" bigint NOT NULL,
	"currency" varchar(3) DEFAULT 'INR' NOT NULL,
	"status" "payment_status" DEFAULT 'pending'::"payment_status" NOT NULL,
	"mxpay_status" text,
	"utr" text,
	"gateway_txn_id" text,
	"paid_at" timestamp with time zone,
	"customer_mobile" text,
	"remark" text,
	"error_code" text,
	"error_description" text,
	"expires_at" timestamp with time zone,
	"captured_via" text,
	"metadata" jsonb DEFAULT '{}' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payments_amount_positive_ck" CHECK ("amount" > 0)
);
--> statement-breakpoint
CREATE TABLE "payout_methods" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"auth_id" uuid NOT NULL,
	"type" "payout_method_type" NOT NULL,
	"title" text NOT NULL,
	"upi_id" text,
	"bank_name" text,
	"account_number" text,
	"ifsc_code" text,
	"account_holder_name" text,
	"phone_number" text,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"auth_id" uuid NOT NULL,
	"amount" bigint NOT NULL,
	"kind" "transaction_kind" NOT NULL,
	"status" "transaction_status" DEFAULT 'pending'::"transaction_status" NOT NULL,
	"note" text,
	"system_note" text,
	"ref_id" uuid,
	"is_automatic" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "transactions_amount_positive_ck" CHECK ("amount" > 0)
);
--> statement-breakpoint
CREATE INDEX "auth_otps_phone_purpose_idx" ON "auth_otps" ("phone","purpose");--> statement-breakpoint
CREATE INDEX "auth_otps_expires_at_idx" ON "auth_otps" ("expires_at");--> statement-breakpoint
CREATE INDEX "auth_is_active_idx" ON "auth" ("is_active");--> statement-breakpoint
CREATE INDEX "auth_user_type_idx" ON "auth" ("user_type");--> statement-breakpoint
CREATE INDEX "wallet_auth_id_idx" ON "wallet" ("auth_id");--> statement-breakpoint
CREATE INDEX "wallet_status_idx" ON "wallet" ("status");--> statement-breakpoint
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
CREATE INDEX "game_rates_is_deleted_idx" ON "game_rates" ("is_deleted");--> statement-breakpoint
CREATE INDEX "game_rates_market_id_idx" ON "game_rates" ("market_id");--> statement-breakpoint
CREATE UNIQUE INDEX "game_rates_default_uq" ON "game_rates" ("game_type") WHERE "market_id" IS NULL AND "is_deleted" = false;--> statement-breakpoint
CREATE UNIQUE INDEX "game_rates_market_uq" ON "game_rates" ("game_type","market_id") WHERE "market_id" IS NOT NULL AND "is_deleted" = false;--> statement-breakpoint
CREATE INDEX "market_bets_auth_id_idx" ON "market_bets" ("auth_id");--> statement-breakpoint
CREATE INDEX "market_bets_market_id_idx" ON "market_bets" ("market_id");--> statement-breakpoint
CREATE INDEX "market_bets_result_id_idx" ON "market_bets" ("result_id");--> statement-breakpoint
CREATE INDEX "market_bets_auth_updated_at_idx" ON "market_bets" ("auth_id","updated_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "market_bets_created_at_primary_opt_idx" ON "market_bets" ("created_at" DESC NULLS LAST,"primary_option");--> statement-breakpoint
CREATE INDEX "market_bets_market_bet_date_idx" ON "market_bets" ("market_id","bet_date");--> statement-breakpoint
CREATE INDEX "market_bets_bet_date_game_type_idx" ON "market_bets" ("bet_date","game_type");--> statement-breakpoint
CREATE INDEX "market_bets_win_status_idx" ON "market_bets" ("win_status");--> statement-breakpoint
CREATE INDEX "market_holidays_market_id_idx" ON "market_holidays" ("market_id");--> statement-breakpoint
CREATE INDEX "market_results_market_id_idx" ON "market_results" ("market_id");--> statement-breakpoint
CREATE INDEX "market_results_result_date_idx" ON "market_results" ("result_date");--> statement-breakpoint
CREATE INDEX "markets_is_deleted_idx" ON "markets" ("is_deleted");--> statement-breakpoint
CREATE INDEX "referrals_referrer_id_idx" ON "referrals" ("referrer_id");--> statement-breakpoint
CREATE INDEX "referrals_referred_auth_id_idx" ON "referrals" ("referred_auth_id");--> statement-breakpoint
CREATE INDEX "referrals_status_idx" ON "referrals" ("status");--> statement-breakpoint
CREATE INDEX "referrals_created_at_idx" ON "referrals" ("created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "user_referral_codes_code_idx" ON "user_referral_codes" ("code");--> statement-breakpoint
CREATE INDEX "app_settings_auth_id_idx" ON "app_settings" ("auth_id");--> statement-breakpoint
CREATE INDEX "app_settings_category_idx" ON "app_settings" ("category");--> statement-breakpoint
CREATE INDEX "app_settings_is_public_idx" ON "app_settings" ("is_public");--> statement-breakpoint
CREATE INDEX "app_settings_is_bookmarked_idx" ON "app_settings" ("is_bookmarked");--> statement-breakpoint
CREATE INDEX "app_settings_created_at_idx" ON "app_settings" ("created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "app_settings_global_slug_uq" ON "app_settings" ("setting_slug") WHERE "auth_id" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "app_settings_auth_slug_uq" ON "app_settings" ("setting_slug","auth_id") WHERE "auth_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "payments_auth_id_idx" ON "payments" ("auth_id");--> statement-breakpoint
CREATE INDEX "payments_transaction_id_idx" ON "payments" ("transaction_id");--> statement-breakpoint
CREATE UNIQUE INDEX "payments_gateway_order_id_uidx" ON "payments" ("gateway_order_id");--> statement-breakpoint
CREATE INDEX "payments_link_token_idx" ON "payments" ("link_token");--> statement-breakpoint
CREATE INDEX "payments_status_idx" ON "payments" ("status");--> statement-breakpoint
CREATE INDEX "payments_created_at_idx" ON "payments" ("created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "payments_expires_at_idx" ON "payments" ("expires_at");--> statement-breakpoint
CREATE INDEX "payout_methods_auth_default_created_idx" ON "payout_methods" ("auth_id","is_default" DESC NULLS LAST,"created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "transactions_auth_id_idx" ON "transactions" ("auth_id");--> statement-breakpoint
CREATE INDEX "transactions_ref_id_kind_idx" ON "transactions" ("ref_id","kind");--> statement-breakpoint
CREATE INDEX "transactions_auth_status_kind_idx" ON "transactions" ("auth_id","status","kind");--> statement-breakpoint
CREATE INDEX "transactions_auth_created_at_idx" ON "transactions" ("auth_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "transactions_created_at_idx" ON "transactions" ("created_at" DESC NULLS LAST);--> statement-breakpoint
ALTER TABLE "wallet" ADD CONSTRAINT "wallet_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "bonus_claims" ADD CONSTRAINT "bonus_claims_bonus_id_bonuses_id_fkey" FOREIGN KEY ("bonus_id") REFERENCES "bonuses"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "bonus_claims" ADD CONSTRAINT "bonus_claims_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "bonus_claims" ADD CONSTRAINT "bonus_claims_transaction_id_transactions_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "bonuses" ADD CONSTRAINT "bonuses_market_id_markets_id_fkey" FOREIGN KEY ("market_id") REFERENCES "markets"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "game_rates" ADD CONSTRAINT "game_rates_market_id_markets_id_fkey" FOREIGN KEY ("market_id") REFERENCES "markets"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "market_bets" ADD CONSTRAINT "market_bets_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "market_bets" ADD CONSTRAINT "market_bets_market_id_markets_id_fkey" FOREIGN KEY ("market_id") REFERENCES "markets"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "market_bets" ADD CONSTRAINT "market_bets_result_id_market_results_id_fkey" FOREIGN KEY ("result_id") REFERENCES "market_results"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "market_holidays" ADD CONSTRAINT "market_holidays_market_id_markets_id_fkey" FOREIGN KEY ("market_id") REFERENCES "markets"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "market_results" ADD CONSTRAINT "market_results_market_id_markets_id_fkey" FOREIGN KEY ("market_id") REFERENCES "markets"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_referrer_id_auth_id_fkey" FOREIGN KEY ("referrer_id") REFERENCES "auth"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_referred_auth_id_auth_id_fkey" FOREIGN KEY ("referred_auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_referral_codes" ADD CONSTRAINT "user_referral_codes_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "app_settings" ADD CONSTRAINT "app_settings_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_transaction_id_transactions_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "payout_methods" ADD CONSTRAINT "payout_methods_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;