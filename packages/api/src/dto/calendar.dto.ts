import z from "zod";

import {
  CALENDAR_ERRORS,
  CALENDAR_EVENTS,
  CALENDAR_SYNC,
  CalendarAccessRole,
  CalendarConnectClient,
  CalendarConnectionStatus,
  CalendarConnectResult,
  CalendarEventStatus,
  CalendarResponseStatus,
  CalendarSyncOutcome,
  RSVP_RESPONSES,
} from "../constants/calendar";
import { storedEnum } from "./enum-value";

const fields = {
  id: z.uuid(),
  time: z.coerce.date(),
  day: z.iso.date(),
};

const maxRangeMs = CALENDAR_EVENTS.MAX_RANGE_DAYS * CALENDAR_SYNC.DAY_MS;
const daySpanMs = (fromDay: string, toDay: string) => Date.parse(toDay) - Date.parse(fromDay);

export const calendarConnectionIdInput = z.object({ id: fields.id });

export const calendarVisibilityInput = z.object({
  calendarId: fields.id,
  isVisible: z.boolean(),
});

export const calendarDefaultInput = z.object({ calendarId: fields.id });

export const calendarEventRangeInput = z
  .object({ from: fields.time, to: fields.time, fromDay: fields.day, toDay: fields.day })
  .refine((range) => range.to > range.from && range.toDay > range.fromDay, {
    message: CALENDAR_ERRORS.RANGE_EMPTY,
  })
  .refine(
    (range) =>
      range.to.getTime() - range.from.getTime() <= maxRangeMs &&
      daySpanMs(range.fromDay, range.toDay) <= maxRangeMs,
    { message: CALENDAR_ERRORS.RANGE_TOO_LONG },
  );

const timedEventTimesInput = z
  .object({
    startsAt: fields.time,
    endsAt: fields.time,
    timeZone: z.string().min(1).optional(),
  })
  .refine((times) => times.endsAt > times.startsAt, { message: CALENDAR_ERRORS.RANGE_EMPTY })
  .refine((times) => times.endsAt.getTime() - times.startsAt.getTime() <= maxRangeMs, {
    message: CALENDAR_ERRORS.RANGE_TOO_LONG,
  });

const allDayEventTimesInput = z
  .object({ startDate: fields.day, endDate: fields.day })
  .refine((times) => times.endDate > times.startDate, { message: CALENDAR_ERRORS.RANGE_EMPTY })
  .refine((times) => daySpanMs(times.startDate, times.endDate) <= maxRangeMs, {
    message: CALENDAR_ERRORS.RANGE_TOO_LONG,
  });

export const calendarEventTimesInput = z.union([timedEventTimesInput, allDayEventTimesInput]);

const eventText = {
  title: z.string().trim().min(1).max(CALENDAR_EVENTS.TITLE_MAX),
  description: z.string().max(CALENDAR_EVENTS.DESCRIPTION_MAX),
  location: z.string().max(CALENDAR_EVENTS.LOCATION_MAX),
};

export const calendarEventCreateInput = z.object({
  calendarId: fields.id.optional(),
  title: eventText.title,
  description: eventText.description.optional(),
  location: eventText.location.optional(),
  times: calendarEventTimesInput,
});

export const calendarEventUpdateInput = z.object({
  id: fields.id,
  title: eventText.title.optional(),
  description: eventText.description.optional(),
  location: eventText.location.optional(),
  times: calendarEventTimesInput.optional(),
});

export const calendarEventIdInput = z.object({ id: fields.id });

export const calendarEventRespondInput = z.object({
  id: fields.id,
  response: z.enum(RSVP_RESPONSES),
});

export const calendarSyncOutcome = z.enum(CalendarSyncOutcome);

export const oauthStateId = fields.id;

export const calendarConnectInput = z
  .object({ client: z.enum(CalendarConnectClient).default(CalendarConnectClient.WEB) })
  .prefault({});

export const calendarConnectCompleteInput = z.object({
  state: z.string(),
  code: z.string().optional(),
  error: z.string().optional(),
});

export const googleCallbackInput = z.object({
  state: z.string().optional(),
  code: z.string().optional(),
  error: z.string().optional(),
});

export const googleNotificationInput = z.object({
  headers: z.object({
    "x-goog-channel-id": z.string().optional(),
    "x-goog-channel-token": z.string().optional(),
    "x-goog-resource-state": z.string().optional(),
  }),
});

export const googleNotificationOutput = z.object({});

export const googleCallbackOutput = z.object({
  headers: z.object({ location: z.url() }),
});

export const calendarOutput = z.object({
  id: fields.id,
  connectionId: fields.id,
  name: z.string(),
  color: z.string(),
  accessRole: storedEnum(CalendarAccessRole),
  isPrimary: z.boolean(),
  isVisible: z.boolean(),
});

export const calendarConnectionOutput = z.object({
  id: fields.id,
  email: z.string(),
  status: storedEnum(CalendarConnectionStatus),
  lastError: z.string().nullable(),
  lastSyncedAt: z.date().nullable(),
  createdAt: z.date(),
  calendars: z.array(calendarOutput.extend({ isDefault: z.boolean() })),
});

export const calendarDefaultOutput = z.object({ calendarId: fields.id });

export const calendarAttendeeOutput = z.object({
  email: z.string(),
  name: z.string().nullable(),
  responseStatus: storedEnum(CalendarResponseStatus),
  isOrganizer: z.boolean(),
  isSelf: z.boolean(),
});

export const calendarEventOutput = z.object({
  id: fields.id,
  calendarId: fields.id,
  calendarName: z.string(),
  calendarColor: z.string(),
  calendarAccessRole: storedEnum(CalendarAccessRole),
  recurringEventId: z.string().nullable(),
  status: storedEnum(CalendarEventStatus),
  title: z.string(),
  description: z.string().nullable(),
  location: z.string().nullable(),
  conferenceUrl: z.string().nullable(),
  htmlLink: z.string().nullable(),
  isAllDay: z.boolean(),
  startsAt: z.date().nullable(),
  endsAt: z.date().nullable(),
  startDate: fields.day.nullable(),
  endDate: fields.day.nullable(),
  timeZone: z.string().nullable(),
  attendees: z.array(calendarAttendeeOutput),
  responseStatus: storedEnum(CalendarResponseStatus).nullable(),
  isBusy: z.boolean(),
  isEditable: z.boolean(),
  canRespond: z.boolean(),
});

export const calendarEventIdOutput = z.object({ id: fields.id });

export const calendarConnectOutput = z.object({ url: z.url() });

export const calendarConnectOutcomeOutput = z.object({
  result: z.enum(CalendarConnectResult),
  connectionId: fields.id.optional(),
});

export const calendarDisconnectOutput = z.object({ id: fields.id, revoked: z.boolean() });

export const calendarSyncOutput = z.object({ outcome: calendarSyncOutcome });

export type CalendarConnectionIdInput = z.infer<typeof calendarConnectionIdInput>;
export type CalendarVisibilityInput = z.infer<typeof calendarVisibilityInput>;
export type CalendarDefaultInput = z.infer<typeof calendarDefaultInput>;
export type CalendarEventRangeInput = z.infer<typeof calendarEventRangeInput>;
export type GoogleCallbackInput = z.infer<typeof googleCallbackInput>;
export type CalendarConnectInput = z.infer<typeof calendarConnectInput>;
export type CalendarEventTimesInput = z.infer<typeof calendarEventTimesInput>;
export type CalendarEventCreateInput = z.infer<typeof calendarEventCreateInput>;
export type CalendarEventUpdateInput = z.infer<typeof calendarEventUpdateInput>;
export type CalendarEventIdInput = z.infer<typeof calendarEventIdInput>;
export type CalendarEventRespondInput = z.infer<typeof calendarEventRespondInput>;

export type CalendarEventFields = {
  title?: string;
  description?: string;
  location?: string;
  times?: CalendarEventTimesInput;
};

export type CalendarConnectOutcome =
  | { result: CalendarConnectResult.CONNECTED; connectionId: string }
  | { result: CalendarConnectResult.DENIED | CalendarConnectResult.FAILED };

export type CalendarConnectionInput = {
  userId: string;
  googleAccountId: string;
  email: string;
  scope: string;
  refreshToken: string;
  accessToken: string;
  accessTokenExpiresAt: Date;
};

export type CalendarInput = {
  externalId: string;
  name: string;
  color: string;
  timeZone?: string | null;
  accessRole: CalendarAccessRole;
  isPrimary: boolean;
};

export type CalendarAttendeeInput = {
  email: string;
  name: string | null;
  responseStatus: CalendarResponseStatus;
  isOrganizer: boolean;
  isSelf: boolean;
};

export type CalendarEventDetails = {
  externalId: string;
  recurringEventId?: string | null;
  etag: string;
  externalUpdatedAt: Date;
  status: CalendarEventStatus;
  title: string;
  description?: string | null;
  location?: string | null;
  conferenceUrl?: string | null;
  htmlLink?: string | null;
  timeZone?: string | null;
  attendees: CalendarAttendeeInput[];
  responseStatus?: CalendarResponseStatus | null;
  isBusy: boolean;
};

export type TimedEventTimes = {
  isAllDay: false;
  startsAt: Date;
  endsAt: Date;
};

export type AllDayEventTimes = {
  isAllDay: true;
  startDate: string;
  endDate: string;
};

export type CalendarEventInput = CalendarEventDetails & (TimedEventTimes | AllDayEventTimes);
