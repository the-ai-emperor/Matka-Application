-- DESTRUCTIVE: narrows user_type enum to ('user', 'demo'); converts legacy 'admin' rows to 'user' first.
UPDATE "auth" SET "user_type" = 'user' WHERE "user_type"::text = 'admin';--> statement-breakpoint
ALTER TABLE "auth" ALTER COLUMN "user_type" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "auth" ALTER COLUMN "user_type" DROP DEFAULT;--> statement-breakpoint
DROP TYPE "user_type";--> statement-breakpoint
CREATE TYPE "user_type" AS ENUM('user', 'demo');--> statement-breakpoint
ALTER TABLE "auth" ALTER COLUMN "user_type" SET DATA TYPE "user_type" USING "user_type"::"user_type";--> statement-breakpoint
ALTER TABLE "auth" ALTER COLUMN "user_type" SET DEFAULT 'user'::"user_type";
