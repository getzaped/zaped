import { sql } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";

export const excluded = (column: PgColumn) => sql`excluded.${sql.identifier(column.name)}`;
