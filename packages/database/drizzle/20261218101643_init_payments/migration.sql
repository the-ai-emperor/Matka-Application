CREATE TYPE "payment_status" AS ENUM('pending', 'captured', 'failed', 'expired');--> statement-breakpoint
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
CREATE INDEX "payments_auth_id_idx" ON "payments" ("auth_id");--> statement-breakpoint
CREATE INDEX "payments_transaction_id_idx" ON "payments" ("transaction_id");--> statement-breakpoint
CREATE UNIQUE INDEX "payments_gateway_order_id_uidx" ON "payments" ("gateway_order_id");--> statement-breakpoint
CREATE INDEX "payments_link_token_idx" ON "payments" ("link_token");--> statement-breakpoint
CREATE INDEX "payments_status_idx" ON "payments" ("status");--> statement-breakpoint
CREATE INDEX "payments_created_at_idx" ON "payments" ("created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "payments_expires_at_idx" ON "payments" ("expires_at");--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_transaction_id_transactions_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE SET NULL;