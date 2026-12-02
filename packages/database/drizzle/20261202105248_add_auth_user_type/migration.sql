CREATE TYPE "user_type" AS ENUM('admin', 'user', 'demo');--> statement-breakpoint
ALTER TABLE "auth" ADD COLUMN "user_type" "user_type" DEFAULT 'user'::"user_type" NOT NULL;--> statement-breakpoint
CREATE INDEX "auth_user_type_idx" ON "auth" ("user_type");