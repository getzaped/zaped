import type {
  CalendarAccessRole,
  CalendarEventStatus,
  CalendarResponseStatus,
} from "../constants/calendar";

export type CalendarConnectionInput = {
  userId: string;
  accountId: string;
  email: string;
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
