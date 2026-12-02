CREATE TYPE "otp_purpose" AS ENUM('user_verification', 'password_reset');--> statement-breakpoint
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
	"is_active" boolean DEFAULT true NOT NULL,
	"is_verified" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "auth_phone_ck" CHECK ("phone" ~ '^[0-9]{10}$')
);
--> statement-breakpoint
CREATE INDEX "auth_otps_phone_purpose_idx" ON "auth_otps" ("phone","purpose");--> statement-breakpoint
CREATE INDEX "auth_otps_expires_at_idx" ON "auth_otps" ("expires_at");--> statement-breakpoint
CREATE INDEX "auth_is_active_idx" ON "auth" ("is_active");