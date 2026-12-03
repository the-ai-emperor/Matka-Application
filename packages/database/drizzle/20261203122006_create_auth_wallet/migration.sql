CREATE TYPE "wallet_status" AS ENUM('active', 'inactive', 'frozen');--> statement-breakpoint
CREATE TABLE "wallet" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"auth_id" uuid NOT NULL CONSTRAINT "wallet_auth_id_uq" UNIQUE,
	"status" "wallet_status" DEFAULT 'active'::"wallet_status" NOT NULL,
	"balance" bigint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "wallet_balance_non_negative_ck" CHECK ("balance" >= 0)
);
--> statement-breakpoint
CREATE INDEX "wallet_auth_id_idx" ON "wallet" ("auth_id");--> statement-breakpoint
CREATE INDEX "wallet_status_idx" ON "wallet" ("status");--> statement-breakpoint
ALTER TABLE "wallet" ADD CONSTRAINT "wallet_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;