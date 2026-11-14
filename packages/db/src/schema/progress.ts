import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

export const progress = pgTable(
  "progress",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    track: text("track").notNull(),
    version: integer("version").notNull(),
    status: text("status").notNull(),
    currentStepKey: text("current_step_key"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [uniqueIndex("progress_user_track_idx").on(table.userId, table.track)],
);

export const progressStep = pgTable(
  "progress_step",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    progressId: uuid("progress_id")
      .notNull()
      .references(() => progress.id, { onDelete: "cascade" }),
    stepKey: text("step_key").notNull(),
    position: integer("position").notNull(),
    status: text("status").notNull(),
    data: jsonb("data").$type<Record<string, unknown>>(),
    errors: jsonb("errors").$type<Record<string, string>>(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("progress_step_progressId_idx").on(table.progressId),
    uniqueIndex("progress_step_progress_step_idx").on(table.progressId, table.stepKey),
  ],
);
