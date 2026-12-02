CREATE TYPE "referral_status" AS ENUM('registered', 'active', 'success');--> statement-breakpoint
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
CREATE INDEX "referrals_referrer_id_idx" ON "referrals" ("referrer_id");--> statement-breakpoint
CREATE INDEX "referrals_referred_auth_id_idx" ON "referrals" ("referred_auth_id");--> statement-breakpoint
CREATE INDEX "referrals_status_idx" ON "referrals" ("status");--> statement-breakpoint
CREATE INDEX "referrals_created_at_idx" ON "referrals" ("created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "user_referral_codes_code_idx" ON "user_referral_codes" ("code");--> statement-breakpoint
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_referrer_id_auth_id_fkey" FOREIGN KEY ("referrer_id") REFERENCES "auth"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_referred_auth_id_auth_id_fkey" FOREIGN KEY ("referred_auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_referral_codes" ADD CONSTRAINT "user_referral_codes_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;