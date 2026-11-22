import { ORPCError } from "@orpc/server";

import { CALENDAR_ERRORS, CALENDAR_EVENTS } from "../constants/calendar";

const writableRoles = new Set<string>(CALENDAR_EVENTS.WRITABLE_ROLES);

type EventGuest = { isSelf: boolean; isOrganizer: boolean };

const organisesOrAlone = (attendees: EventGuest[]) =>
  attendees.length === 0 || attendees.some((guest) => guest.isSelf && guest.isOrganizer);

const invited = (attendees: EventGuest[]) =>
  attendees.some((guest) => guest.isSelf && !guest.isOrganizer);

export const canEditEvent = (accessRole: string, attendees: EventGuest[]) =>
  writableRoles.has(accessRole) && organisesOrAlone(attendees);

export const canRespondToEvent = (accessRole: string, attendees: EventGuest[]) =>
  writableRoles.has(accessRole) && invited(attendees);

export const withEventAccess = <T extends { calendarAccessRole: string; attendees: EventGuest[] }>(
  event: T,
) => ({
  ...event,
  isEditable: canEditEvent(event.calendarAccessRole, event.attendees),
  canRespond: canRespondToEvent(event.calendarAccessRole, event.attendees),
});

export function assertWritable(accessRole: string) {
  if (!writableRoles.has(accessRole)) {
    throw new ORPCError("FORBIDDEN", { message: CALENDAR_ERRORS.READ_ONLY });
  }
}

export function assertEditable(accessRole: string, attendees: EventGuest[]) {
  assertWritable(accessRole);
  if (!organisesOrAlone(attendees)) {
    throw new ORPCError("FORBIDDEN", { message: CALENDAR_ERRORS.NOT_ORGANIZER });
  }
}

export function assertInvited(accessRole: string, attendees: EventGuest[]) {
  assertWritable(accessRole);
  if (!invited(attendees)) {
    throw new ORPCError("FORBIDDEN", { message: CALENDAR_ERRORS.NOT_INVITED });
  }
}
