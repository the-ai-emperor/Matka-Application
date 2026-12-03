CREATE TYPE "game_type" AS ENUM('single_ank', 'jodi', 'single_panna', 'double_panna', 'triple_panna', 'half_sangam', 'full_sangam');--> statement-breakpoint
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
CREATE TABLE "market_holidays" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"market_id" uuid NOT NULL,
	"date" date NOT NULL,
	"reason" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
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
CREATE INDEX "game_rates_is_deleted_idx" ON "game_rates" ("is_deleted");--> statement-breakpoint
CREATE INDEX "game_rates_market_id_idx" ON "game_rates" ("market_id");--> statement-breakpoint
CREATE UNIQUE INDEX "game_rates_default_uq" ON "game_rates" ("game_type") WHERE "market_id" IS NULL AND "is_deleted" = false;--> statement-breakpoint
CREATE UNIQUE INDEX "game_rates_market_uq" ON "game_rates" ("game_type","market_id") WHERE "market_id" IS NOT NULL AND "is_deleted" = false;--> statement-breakpoint
CREATE INDEX "market_holidays_market_id_idx" ON "market_holidays" ("market_id");--> statement-breakpoint
CREATE INDEX "markets_is_deleted_idx" ON "markets" ("is_deleted");--> statement-breakpoint
ALTER TABLE "game_rates" ADD CONSTRAINT "game_rates_market_id_markets_id_fkey" FOREIGN KEY ("market_id") REFERENCES "markets"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "market_holidays" ADD CONSTRAINT "market_holidays_market_id_markets_id_fkey" FOREIGN KEY ("market_id") REFERENCES "markets"("id") ON DELETE CASCADE;