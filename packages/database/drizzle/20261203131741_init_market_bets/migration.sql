CREATE TYPE "winning_status" AS ENUM('pending', 'win', 'lost', 'refunded', 'cancelled');--> statement-breakpoint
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
CREATE INDEX "market_bets_auth_id_idx" ON "market_bets" ("auth_id");--> statement-breakpoint
CREATE INDEX "market_bets_market_id_idx" ON "market_bets" ("market_id");--> statement-breakpoint
CREATE INDEX "market_bets_auth_updated_at_idx" ON "market_bets" ("auth_id","updated_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "market_bets_created_at_primary_opt_idx" ON "market_bets" ("created_at" DESC NULLS LAST,"primary_option");--> statement-breakpoint
CREATE INDEX "market_bets_market_bet_date_idx" ON "market_bets" ("market_id","bet_date");--> statement-breakpoint
CREATE INDEX "market_bets_bet_date_game_type_idx" ON "market_bets" ("bet_date","game_type");--> statement-breakpoint
CREATE INDEX "market_bets_win_status_idx" ON "market_bets" ("win_status");--> statement-breakpoint
ALTER TABLE "market_bets" ADD CONSTRAINT "market_bets_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "market_bets" ADD CONSTRAINT "market_bets_market_id_markets_id_fkey" FOREIGN KEY ("market_id") REFERENCES "markets"("id") ON DELETE RESTRICT;