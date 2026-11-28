import { boolean, pgTable, smallint, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { user } from "./auth";
import { calendar } from "./calendar";

export const preference = pgTable("preference", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  theme: text("theme").default("system").notNull(),
  weekStartsOn: smallint("week_starts_on").default(1).notNull(),
  clockFormat: text("clock_format").default("H24").notNull(),
  shadeWeekends: boolean("shade_weekends").default(true).notNull(),
  defaultView: text("default_view").default("week").notNull(),
  defaultLayout: text("default_layout").default("split").notNull(),
  defaultTab: text("default_tab").default("today").notNull(),
  blockMinutes: smallint("block_minutes").default(30).notNull(),
  dayStartHour: smallint("day_start_hour").default(8).notNull(),
  defaultCalendarId: uuid("default_calendar_id").references(() => calendar.id, {
    onDelete: "set null",
  }),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
