ALTER TABLE "app_settings" ADD COLUMN "is_bookmarked" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX "app_settings_is_bookmarked_idx" ON "app_settings" ("is_bookmarked");