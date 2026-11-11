import type { Session } from "@zaped/auth";
import type { Database } from "@zaped/db";

export type Context = {
  session: Session | null;
  db: Database;
};
