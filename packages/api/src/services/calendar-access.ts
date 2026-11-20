import { ORPCError } from "@orpc/server";

import { CALENDAR_ERRORS, CALENDAR_EVENTS } from "../constants/calendar";

const writableRoles = new Set<string>(CALENDAR_EVENTS.WRITABLE_ROLES);

export function assertWritable(accessRole: string) {
  if (!writableRoles.has(accessRole)) {
    throw new ORPCError("FORBIDDEN", { message: CALENDAR_ERRORS.READ_ONLY });
  }
}
