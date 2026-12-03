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
CREATE INDEX "market_bets_result_id_idx" ON "market_bets" ("result_id");--> statement-breakpoint
CREATE INDEX "market_results_market_id_idx" ON "market_results" ("market_id");--> statement-breakpoint
CREATE INDEX "market_results_result_date_idx" ON "market_results" ("result_date");--> statement-breakpoint
ALTER TABLE "market_bets" ADD CONSTRAINT "market_bets_result_id_market_results_id_fkey" FOREIGN KEY ("result_id") REFERENCES "market_results"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "market_results" ADD CONSTRAINT "market_results_market_id_markets_id_fkey" FOREIGN KEY ("market_id") REFERENCES "markets"("id") ON DELETE CASCADE;