import type { calendar_v3 } from "@googleapis/calendar";
import z from "zod";

import {
  CalendarAccessRole,
  CalendarEventStatus,
  CalendarResponseStatus,
  GOOGLE_CALENDAR,
  type RsvpResponse,
} from "../../constants/calendar";
import type {
  AllDayEventTimes,
  CalendarAttendeeInput,
  CalendarEventDetails,
  CalendarEventFields,
  CalendarEventInput,
  CalendarEventTimesInput,
  CalendarInput,
  TimedEventTimes,
} from "../../dto/calendar.dto";

export type CalendarEventChanges = {
  upserts: CalendarEventInput[];
  deletes: string[];
};

const googleAccessRole = z.enum(["owner", "writer", "reader", "freeBusyReader"]);
const googleResponseStatus = z.enum(["needsAction", "accepted", "tentative", "declined"]);
const googleEventStatus = z.enum(["confirmed", "tentative"]);

const ACCESS_ROLES: Record<z.infer<typeof googleAccessRole>, CalendarAccessRole> = {
  owner: CalendarAccessRole.OWNER,
  writer: CalendarAccessRole.WRITER,
  reader: CalendarAccessRole.READER,
  freeBusyReader: CalendarAccessRole.FREE_BUSY,
};

const RESPONSE_STATUSES: Record<z.infer<typeof googleResponseStatus>, CalendarResponseStatus> = {
  needsAction: CalendarResponseStatus.NEEDS_ACTION,
  accepted: CalendarResponseStatus.ACCEPTED,
  tentative: CalendarResponseStatus.TENTATIVE,
  declined: CalendarResponseStatus.DECLINED,
};

const EVENT_STATUSES: Record<z.infer<typeof googleEventStatus>, CalendarEventStatus> = {
  confirmed: CalendarEventStatus.CONFIRMED,
  tentative: CalendarEventStatus.TENTATIVE,
};

const googleCalendar = z
  .object({
    id: z.string(),
    summary: z.string().optional(),
    summaryOverride: z.string().optional(),
    backgroundColor: z.string().default(GOOGLE_CALENDAR.DEFAULT_COLOR),
    timeZone: z.string().nullish(),
    accessRole: googleAccessRole.transform((role) => ACCESS_ROLES[role]),
    primary: z.boolean().default(false),
  })
  .transform((entry): CalendarInput => ({
    externalId: entry.id,
    name: entry.summaryOverride ?? entry.summary ?? entry.id,
    color: entry.backgroundColor,
    timeZone: entry.timeZone,
    accessRole: entry.accessRole,
    isPrimary: entry.primary,
  }));

const googleAttendee = z
  .object({
    email: z.string(),
    displayName: z.string().nullable().default(null),
    responseStatus: googleResponseStatus
      .transform((status) => RESPONSE_STATUSES[status])
      .catch(CalendarResponseStatus.NEEDS_ACTION),
    organizer: z.boolean().default(false),
    self: z.boolean().default(false),
  })
  .transform((attendee): CalendarAttendeeInput => ({
    email: attendee.email,
    name: attendee.displayName,
    responseStatus: attendee.responseStatus,
    isOrganizer: attendee.organizer,
    isSelf: attendee.self,
  }));

const entryPoint = z.object({
  entryPointType: z.string().optional(),
  uri: z.string().optional(),
});

const googleEvent = z
  .object({
    id: z.string(),
    etag: z.string(),
    updated: z.iso.datetime({ offset: true }),
    status: googleEventStatus.default("confirmed").transform((status) => EVENT_STATUSES[status]),
    summary: z.string().default(""),
    description: z.string().nullish(),
    location: z.string().nullish(),
    hangoutLink: z.string().nullish(),
    conferenceData: z
      .object({ entryPoints: z.array(entryPoint).default([]) })
      .default({ entryPoints: [] }),
    htmlLink: z.string().nullish(),
    recurringEventId: z.string().nullish(),
    start: z.object({ timeZone: z.string().nullish() }),
    attendees: z.array(z.unknown()).default([]),
    transparency: z.string().optional(),
  })
  .transform((event): CalendarEventDetails => {
    const attendees = parseEach(googleAttendee, event.attendees);
    const video = event.conferenceData.entryPoints.find(
      (entry) => entry.entryPointType === "video",
    );
    return {
      externalId: event.id,
      recurringEventId: event.recurringEventId,
      etag: event.etag,
      externalUpdatedAt: new Date(event.updated),
      status: event.status,
      title: event.summary,
      description: event.description,
      location: event.location,
      conferenceUrl: event.hangoutLink ?? video?.uri,
      htmlLink: event.htmlLink,
      timeZone: event.start.timeZone,
      attendees,
      responseStatus: attendees.find((attendee) => attendee.isSelf)?.responseStatus,
      isBusy: event.transparency !== "transparent",
    };
  });

const eventTimes = z.union([
  z
    .object({
      start: z.object({ dateTime: z.iso.datetime({ offset: true }) }),
      end: z.object({ dateTime: z.iso.datetime({ offset: true }) }),
    })
    .transform(({ start, end }): TimedEventTimes => ({
      isAllDay: false,
      startsAt: new Date(start.dateTime),
      endsAt: new Date(end.dateTime),
    })),
  z
    .object({
      start: z.object({ date: z.iso.date() }),
      end: z.object({ date: z.iso.date() }),
    })
    .transform(({ start, end }): AllDayEventTimes => ({
      isAllDay: true,
      startDate: start.date,
      endDate: end.date,
    })),
]);

const cancelledEvent = z.object({ id: z.string(), status: z.literal("cancelled") });

function parseEach<T>(schema: z.ZodType<T>, items: unknown[]): T[] {
  return items.flatMap((item) => {
    const result = schema.safeParse(item);
    if (!result.success) return [];
    return [result.data];
  });
}

export function toCalendars(items: unknown[]): CalendarInput[] {
  return parseEach(googleCalendar, items);
}

export function toEvent(item: unknown): CalendarEventInput | null {
  const details = googleEvent.safeParse(item);
  const times = eventTimes.safeParse(item);
  if (!details.success || !times.success) return null;
  return { ...details.data, ...times.data };
}

export function toEventChanges(items: unknown[]): CalendarEventChanges {
  const changes: CalendarEventChanges = { upserts: [], deletes: [] };
  for (const item of items) {
    const cancelled = cancelledEvent.safeParse(item);
    if (cancelled.success) {
      changes.deletes.push(cancelled.data.id);
      continue;
    }
    const event = toEvent(item);
    if (event) changes.upserts.push(event);
  }
  return changes;
}

function toGoogleTimes(times: CalendarEventTimesInput): calendar_v3.Schema$Event {
  if ("startsAt" in times) {
    const timeZone = times.timeZone ?? null;
    return {
      start: { dateTime: times.startsAt.toISOString(), timeZone, date: null },
      end: { dateTime: times.endsAt.toISOString(), timeZone, date: null },
    };
  }
  return {
    start: { date: times.startDate, dateTime: null, timeZone: null },
    end: { date: times.endDate, dateTime: null, timeZone: null },
  };
}

const GOOGLE_RSVP: Record<RsvpResponse, string> = {
  [CalendarResponseStatus.ACCEPTED]: "accepted",
  [CalendarResponseStatus.TENTATIVE]: "tentative",
  [CalendarResponseStatus.DECLINED]: "declined",
};

const googleGuestList = z.object({
  etag: z.string(),
  attendees: z
    .array(
      z.object({
        id: z.string().nullish(),
        email: z.string().nullish(),
        displayName: z.string().nullish(),
        organizer: z.boolean().nullish(),
        self: z.boolean().nullish(),
        resource: z.boolean().nullish(),
        optional: z.boolean().nullish(),
        responseStatus: z.string().nullish(),
        comment: z.string().nullish(),
        additionalGuests: z.number().nullish(),
      }),
    )
    .default([]),
});

export function withSelfResponse(item: unknown, response: RsvpResponse) {
  const parsed = googleGuestList.safeParse(item);
  if (!parsed.success || !parsed.data.attendees.some((guest) => guest.self)) return null;
  return {
    etag: parsed.data.etag,
    attendees: parsed.data.attendees.map((guest) =>
      guest.self ? { ...guest, responseStatus: GOOGLE_RSVP[response] } : guest,
    ),
  };
}

export function toGoogleEvent(fields: CalendarEventFields): calendar_v3.Schema$Event {
  return {
    summary: fields.title,
    description: fields.description,
    location: fields.location,
    ...(fields.times && toGoogleTimes(fields.times)),
  };
}
