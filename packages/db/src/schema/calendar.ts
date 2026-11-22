import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

export type CalendarEventAttendee = {
  email: string;
  name: string | null;
  responseStatus: string;
  isOrganizer: boolean;
  isSelf: boolean;
};

export const calendarConnection = pgTable(
  "calendar_connection",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    googleAccountId: text("google_account_id").notNull(),
    email: text("email").notNull(),
    scope: text("scope").notNull(),
    refreshToken: text("refresh_token").notNull(),
    accessToken: text("access_token").notNull(),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }).notNull(),
    status: text("status").notNull(),
    lastError: text("last_error"),
    lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    uniqueIndex("calendar_connection_userId_googleAccountId_idx").on(
      table.userId,
      table.googleAccountId,
    ),
  ],
);

export const calendarOAuthState = pgTable(
  "calendar_oauth_state",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    codeVerifier: text("code_verifier").notNull(),
    client: text("client").default("WEB").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("calendar_oauth_state_userId_idx").on(table.userId)],
);

export const calendar = pgTable(
  "calendar",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    connectionId: uuid("connection_id")
      .notNull()
      .references(() => calendarConnection.id, { onDelete: "cascade" }),
    externalId: text("external_id").notNull(),
    name: text("name").notNull(),
    color: text("color").notNull(),
    timeZone: text("time_zone"),
    accessRole: text("access_role").notNull(),
    isPrimary: boolean("is_primary").default(false).notNull(),
    isVisible: boolean("is_visible").default(true).notNull(),
    syncToken: text("sync_token"),
    syncedAt: timestamp("synced_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    index("calendar_userId_idx").on(table.userId),
    uniqueIndex("calendar_connection_external_idx").on(table.connectionId, table.externalId),
  ],
);

export const calendarEvent = pgTable(
  "calendar_event",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    calendarId: uuid("calendar_id")
      .notNull()
      .references(() => calendar.id, { onDelete: "cascade" }),
    externalId: text("external_id").notNull(),
    recurringEventId: text("recurring_event_id"),
    etag: text("etag").notNull(),
    externalUpdatedAt: timestamp("external_updated_at", { withTimezone: true }).notNull(),
    status: text("status").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    location: text("location"),
    conferenceUrl: text("conference_url"),
    htmlLink: text("html_link"),
    isAllDay: boolean("is_all_day").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    startDate: date("start_date", { mode: "string" }),
    endDate: date("end_date", { mode: "string" }),
    timeZone: text("time_zone"),
    attendees: jsonb("attendees").$type<CalendarEventAttendee[]>().default([]).notNull(),
    responseStatus: text("response_status"),
    isBusy: boolean("is_busy").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    uniqueIndex("calendar_event_calendar_external_idx").on(table.calendarId, table.externalId),
    index("calendar_event_userId_startsAt_idx").on(table.userId, table.startsAt),
    index("calendar_event_userId_startDate_idx").on(table.userId, table.startDate),
    check(
      "calendar_event_times_check",
      sql`(${table.isAllDay} and ${table.startDate} is not null and ${table.endDate} is not null) or (not ${table.isAllDay} and ${table.startsAt} is not null and ${table.endsAt} is not null)`,
    ),
  ],
);

export const calendarChannel = pgTable(
  "calendar_channel",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    calendarId: uuid("calendar_id")
      .notNull()
      .references(() => calendar.id, { onDelete: "cascade" }),
    resourceId: text("resource_id").notNull(),
    token: text("token").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [uniqueIndex("calendar_channel_calendar_idx").on(table.calendarId)],
);
