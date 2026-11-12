import type { Context as ApiContext } from "@zaped/api";
import type { Session } from "@zaped/auth";
import type { EvlogVariables } from "evlog/hono";
import type { Context as HonoContext } from "hono";

export type AppEnv = EvlogVariables & { Variables: { session: Session | null } };

export type CreateContextOptions = {
  context: HonoContext<AppEnv>;
};

export function createContext({ context }: CreateContextOptions): ApiContext {
  return { session: context.get("session") };
}
