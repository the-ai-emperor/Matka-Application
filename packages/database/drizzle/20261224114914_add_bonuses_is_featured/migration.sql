ALTER TABLE "bonuses" ADD COLUMN "is_featured" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX "bonuses_is_featured_idx" ON "bonuses" ("is_featured");