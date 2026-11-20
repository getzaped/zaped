CREATE TABLE "account" (
	"id" text PRIMARY KEY,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL UNIQUE,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "calendar" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"connection_id" uuid NOT NULL,
	"external_id" text NOT NULL,
	"name" text NOT NULL,
	"color" text NOT NULL,
	"time_zone" text,
	"access_role" text NOT NULL,
	"is_primary" boolean DEFAULT false NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"sync_token" text,
	"synced_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "calendar_connection" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"google_account_id" text NOT NULL,
	"email" text NOT NULL,
	"scope" text NOT NULL,
	"refresh_token" text NOT NULL,
	"access_token" text NOT NULL,
	"access_token_expires_at" timestamp with time zone NOT NULL,
	"status" text NOT NULL,
	"last_error" text,
	"last_synced_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "calendar_event" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"calendar_id" uuid NOT NULL,
	"external_id" text NOT NULL,
	"recurring_event_id" text,
	"etag" text NOT NULL,
	"external_updated_at" timestamp with time zone NOT NULL,
	"status" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"location" text,
	"conference_url" text,
	"html_link" text,
	"is_all_day" boolean NOT NULL,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"start_date" date,
	"end_date" date,
	"time_zone" text,
	"attendees" jsonb DEFAULT '[]' NOT NULL,
	"response_status" text,
	"is_busy" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" text NOT NULL,
	CONSTRAINT "calendar_event_times_check" CHECK (("is_all_day" and "start_date" is not null and "end_date" is not null) or (not "is_all_day" and "starts_at" is not null and "ends_at" is not null))
);
--> statement-breakpoint
CREATE TABLE "calendar_oauth_state" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"code_verifier" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "list" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"color" text NOT NULL,
	"is_inbox" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "preference" (
	"user_id" text PRIMARY KEY,
	"theme" text DEFAULT 'system' NOT NULL,
	"week_starts_on" smallint DEFAULT 1 NOT NULL,
	"clock_format" text DEFAULT 'H24' NOT NULL,
	"shade_weekends" boolean DEFAULT true NOT NULL,
	"default_view" text DEFAULT 'week' NOT NULL,
	"default_layout" text DEFAULT 'split' NOT NULL,
	"default_tab" text DEFAULT 'today' NOT NULL,
	"block_minutes" smallint DEFAULT 30 NOT NULL,
	"day_start_hour" smallint DEFAULT 8 NOT NULL,
	"default_calendar_id" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "progress" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"track" text NOT NULL,
	"version" integer NOT NULL,
	"status" text NOT NULL,
	"current_step_key" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	"user_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "progress_step" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"progress_id" uuid NOT NULL,
	"step_key" text NOT NULL,
	"position" integer NOT NULL,
	"status" text NOT NULL,
	"data" jsonb,
	"errors" jsonb,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "todo" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"text" text NOT NULL,
	"completed" boolean DEFAULT false NOT NULL,
	"due_on" date,
	"scheduled_at" timestamp with time zone,
	"duration" integer,
	"priority" smallint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"list_id" uuid NOT NULL,
	"user_id" text NOT NULL
);
--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "account" ("user_id");--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "session" ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" ("identifier");--> statement-breakpoint
CREATE INDEX "calendar_userId_idx" ON "calendar" ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "calendar_connection_external_idx" ON "calendar" ("connection_id","external_id");--> statement-breakpoint
CREATE UNIQUE INDEX "calendar_connection_userId_googleAccountId_idx" ON "calendar_connection" ("user_id","google_account_id");--> statement-breakpoint
CREATE UNIQUE INDEX "calendar_event_calendar_external_idx" ON "calendar_event" ("calendar_id","external_id");--> statement-breakpoint
CREATE INDEX "calendar_event_userId_startsAt_idx" ON "calendar_event" ("user_id","starts_at");--> statement-breakpoint
CREATE INDEX "calendar_event_userId_startDate_idx" ON "calendar_event" ("user_id","start_date");--> statement-breakpoint
CREATE INDEX "calendar_oauth_state_userId_idx" ON "calendar_oauth_state" ("user_id");--> statement-breakpoint
CREATE INDEX "list_userId_idx" ON "list" ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "list_one_inbox_per_user_idx" ON "list" ("user_id") WHERE "is_inbox";--> statement-breakpoint
CREATE UNIQUE INDEX "progress_user_track_idx" ON "progress" ("user_id","track");--> statement-breakpoint
CREATE INDEX "progress_step_progressId_idx" ON "progress_step" ("progress_id");--> statement-breakpoint
CREATE UNIQUE INDEX "progress_step_progress_step_idx" ON "progress_step" ("progress_id","step_key");--> statement-breakpoint
CREATE INDEX "todo_userId_idx" ON "todo" ("user_id");--> statement-breakpoint
CREATE INDEX "todo_userId_scheduledAt_idx" ON "todo" ("user_id","scheduled_at");--> statement-breakpoint
CREATE INDEX "todo_listId_idx" ON "todo" ("list_id");--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "calendar" ADD CONSTRAINT "calendar_connection_id_calendar_connection_id_fkey" FOREIGN KEY ("connection_id") REFERENCES "calendar_connection"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "calendar" ADD CONSTRAINT "calendar_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "calendar_connection" ADD CONSTRAINT "calendar_connection_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "calendar_event" ADD CONSTRAINT "calendar_event_calendar_id_calendar_id_fkey" FOREIGN KEY ("calendar_id") REFERENCES "calendar"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "calendar_event" ADD CONSTRAINT "calendar_event_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "calendar_oauth_state" ADD CONSTRAINT "calendar_oauth_state_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "list" ADD CONSTRAINT "list_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "preference" ADD CONSTRAINT "preference_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "preference" ADD CONSTRAINT "preference_default_calendar_id_calendar_id_fkey" FOREIGN KEY ("default_calendar_id") REFERENCES "calendar"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "progress" ADD CONSTRAINT "progress_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "progress_step" ADD CONSTRAINT "progress_step_progress_id_progress_id_fkey" FOREIGN KEY ("progress_id") REFERENCES "progress"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "todo" ADD CONSTRAINT "todo_list_id_list_id_fkey" FOREIGN KEY ("list_id") REFERENCES "list"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "todo" ADD CONSTRAINT "todo_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;