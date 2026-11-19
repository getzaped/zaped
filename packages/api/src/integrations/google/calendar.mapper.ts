import type { calendar_v3 } from "@googleapis/calendar";
import type { CalendarEventAttendee, calendar, calendarEvent } from "@zaped/db/schema/calendar";

import {
  CalendarAccessRole,
  CalendarEventStatus,
  CalendarResponseStatus,
  GOOGLE_CALENDAR,
} from "../../constants/calendar";

type Generated = "id" | "userId" | "createdAt" | "updatedAt";

export type CalendarData = Omit<
  typeof calendar.$inferInsert,
  Generated | "connectionId" | "isVisible" | "syncToken" | "syncedAt"
>;

export type CalendarEventData = Omit<typeof calendarEvent.$inferInsert, Generated | "calendarId">;

export type CalendarEventChange =
  | { kind: "UPSERT"; event: CalendarEventData }
  | { kind: "DELETE"; externalId: string }
  | { kind: "SKIP" };

const ACCESS_ROLES: Record<string, CalendarAccessRole> = {
  owner: CalendarAccessRole.OWNER,
  writer: CalendarAccessRole.WRITER,
  reader: CalendarAccessRole.READER,
  freeBusyReader: CalendarAccessRole.FREE_BUSY,
};

const RESPONSE_STATUSES: Record<string, CalendarResponseStatus> = {
  needsAction: CalendarResponseStatus.NEEDS_ACTION,
  accepted: CalendarResponseStatus.ACCEPTED,
  tentative: CalendarResponseStatus.TENTATIVE,
  declined: CalendarResponseStatus.DECLINED,
};

const responseStatusOf = (value: string | null | undefined) =>
  (value && RESPONSE_STATUSES[value]) || CalendarResponseStatus.NEEDS_ACTION;

export function toCalendar(entry: calendar_v3.Schema$CalendarListEntry): CalendarData | null {
  const accessRole = entry.accessRole ? ACCESS_ROLES[entry.accessRole] : undefined;
  if (!entry.id || !accessRole) return null;
  return {
    externalId: entry.id,
    name: entry.summaryOverride || entry.summary || entry.id,
    color: entry.backgroundColor || GOOGLE_CALENDAR.DEFAULT_COLOR,
    timeZone: entry.timeZone ?? null,
    accessRole,
    isPrimary: entry.primary === true,
  };
}

const timesOf = (event: calendar_v3.Schema$Event) => {
  const { start, end } = event;
  if (start?.dateTime && end?.dateTime) {
    return {
      isAllDay: false,
      startsAt: new Date(start.dateTime),
      endsAt: new Date(end.dateTime),
      startDate: null,
      endDate: null,
    };
  }
  if (start?.date && end?.date) {
    return {
      isAllDay: true,
      startsAt: null,
      endsAt: null,
      startDate: start.date,
      endDate: end.date,
    };
  }
  return null;
};

const conferenceUrlOf = (event: calendar_v3.Schema$Event) =>
  event.hangoutLink ??
  event.conferenceData?.entryPoints?.find((entry) => entry.entryPointType === "video")?.uri ??
  null;

const attendeesOf = (event: calendar_v3.Schema$Event): CalendarEventAttendee[] =>
  (event.attendees ?? []).flatMap((attendee) =>
    attendee.email
      ? [
          {
            email: attendee.email,
            name: attendee.displayName ?? null,
            responseStatus: responseStatusOf(attendee.responseStatus),
            isOrganizer: attendee.organizer === true,
            isSelf: attendee.self === true,
          },
        ]
      : [],
  );

export function toEventChange(event: calendar_v3.Schema$Event): CalendarEventChange {
  if (!event.id) return { kind: "SKIP" };
  if (event.status === "cancelled") return { kind: "DELETE", externalId: event.id };
  const times = timesOf(event);
  if (!event.etag || !event.updated || !times) return { kind: "SKIP" };
  const attendees = attendeesOf(event);
  const self = attendees.find((attendee) => attendee.isSelf);
  return {
    kind: "UPSERT",
    event: {
      externalId: event.id,
      recurringEventId: event.recurringEventId ?? null,
      etag: event.etag,
      externalUpdatedAt: new Date(event.updated),
      status:
        event.status === "tentative"
          ? CalendarEventStatus.TENTATIVE
          : CalendarEventStatus.CONFIRMED,
      title: event.summary ?? "",
      description: event.description ?? null,
      location: event.location ?? null,
      conferenceUrl: conferenceUrlOf(event),
      htmlLink: event.htmlLink ?? null,
      ...times,
      timeZone: event.start?.timeZone ?? null,
      attendees,
      responseStatus: self?.responseStatus ?? null,
      isBusy: event.transparency !== "transparent",
    },
  };
}
