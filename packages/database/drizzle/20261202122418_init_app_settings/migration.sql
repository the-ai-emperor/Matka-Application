CREATE TABLE "app_settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"setting_slug" text NOT NULL,
	"label" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"value" text NOT NULL,
	"value_type" text DEFAULT 'string' NOT NULL,
	"category" text DEFAULT 'general' NOT NULL,
	"is_public" boolean DEFAULT true NOT NULL,
	"auth_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "app_settings_auth_id_idx" ON "app_settings" ("auth_id");--> statement-breakpoint
CREATE INDEX "app_settings_category_idx" ON "app_settings" ("category");--> statement-breakpoint
CREATE INDEX "app_settings_is_public_idx" ON "app_settings" ("is_public");--> statement-breakpoint
CREATE INDEX "app_settings_created_at_idx" ON "app_settings" ("created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "app_settings_global_slug_uq" ON "app_settings" ("setting_slug") WHERE "auth_id" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "app_settings_auth_slug_uq" ON "app_settings" ("setting_slug","auth_id") WHERE "auth_id" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "app_settings" ADD CONSTRAINT "app_settings_auth_id_auth_id_fkey" FOREIGN KEY ("auth_id") REFERENCES "auth"("id") ON DELETE CASCADE;