CREATE TYPE "payout_method_type" AS ENUM('upi', 'bank', 'phone');--> statement-breakpoint
CREATE TYPE "transaction_kind" AS ENUM('deposit', 'withdrawal', 'bet', 'bet_win', 'bet_refund', 'settlement_add', 'settlement_subtract', 'bonus');--> statement-breakpoint
CREATE TYPE "transaction_status" AS ENUM('pending', 'success', 'failed');--> statement-breakpoint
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
CREATE INDEX "payout_methods_auth_default_created_idx" ON "payout_methods" ("auth_id","is_default" DESC NULLS LAST,"created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "transactions_auth_id_idx" ON "transactions" ("auth_id");--> statement-breakpoint
CREATE INDEX "transactions_ref_id_kind_idx" ON "transactions" ("ref_id","kind");--> statement-breakpoint
CREATE INDEX "transactions_auth_status_kind_idx" ON "transactions" ("auth_id","status","kind");--> statement-breakpoint
CREATE INDEX "transactions_auth_created_at_idx" ON "transactions" ("auth_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "transactions_created_at_idx" ON "transactions" ("created_at" DESC NULLS LAST);--> statement-breakpoint
ALTER TABLE "payout_methods" ADD CONSTRAINT "payout_methods_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;