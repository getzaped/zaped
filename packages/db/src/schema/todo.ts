import {
  boolean,
  date,
  index,
  integer,
  pgTable,
  smallint,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { list } from "./list";

export const todo = pgTable(
  "todo",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    text: text("text").notNull(),
    completed: boolean("completed").default(false).notNull(),
    dueOn: date("due_on", { mode: "string" }),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    duration: integer("duration"),
    priority: smallint("priority"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    listId: uuid("list_id")
      .notNull()
      .references(() => list.id, { onDelete: "restrict" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    index("todo_userId_idx").on(table.userId),
    index("todo_userId_scheduledAt_idx").on(table.userId, table.scheduledAt),
    index("todo_listId_idx").on(table.listId),
  ],
);
