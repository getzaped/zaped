CREATE TABLE "calendar_channel" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"calendar_id" uuid NOT NULL,
	"resource_id" text NOT NULL,
	"token" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "calendar_channel_calendar_idx" ON "calendar_channel" ("calendar_id");--> statement-breakpoint
ALTER TABLE "calendar_channel" ADD CONSTRAINT "calendar_channel_calendar_id_calendar_id_fkey" FOREIGN KEY ("calendar_id") REFERENCES "calendar"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "calendar_channel" ADD CONSTRAINT "calendar_channel_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;