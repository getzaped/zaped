import type { Session } from "@zaped/auth";

export type Context = {
  session: Session | null;
};
