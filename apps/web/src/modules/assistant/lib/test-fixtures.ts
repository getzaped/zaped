import { ClockFormat } from "@/constants/preference";

import type { AssistantData, CalendarEvent, List, Todo } from "../types";

export const at = (day: number, hour: number, minute = 0) => new Date(2026, 10, day, hour, minute);

export const LIST: List = {
  id: "list-work",
  name: "Work",
  color: "#000000",
  isInbox: false,
  createdAt: at(1, 9),
};

export function todo(overrides: Partial<Todo>): Todo {
  return {
    id: crypto.randomUUID(),
    text: "Task",
    completed: false,
    dueOn: null,
    scheduledAt: null,
    duration: null,
    priority: null,
    createdAt: at(1, 9),
    listId: LIST.id,
    ...overrides,
  };
}

export function event(overrides: Partial<CalendarEvent>): CalendarEvent {
  return {
    id: crypto.randomUUID(),
    calendarId: crypto.randomUUID(),
    calendarName: "Personal",
    calendarColor: "#000000",
    calendarAccessRole: "OWNER",
    recurringEventId: null,
    status: "CONFIRMED",
    title: "Event",
    description: null,
    location: null,
    conferenceUrl: null,
    htmlLink: null,
    isAllDay: false,
    startsAt: null,
    endsAt: null,
    startDate: null,
    endDate: null,
    timeZone: null,
    attendees: [],
    responseStatus: null,
    isBusy: true,
    isEditable: true,
    canRespond: false,
    ...overrides,
  };
}

export function fakeData(overrides: Partial<AssistantData> = {}): AssistantData {
  return {
    now: () => at(25, 12),
    dayStartHour: () => 9,
    clock: () => ClockFormat.H24,
    todos: async () => [],
    lists: async () => [LIST],
    calendars: async () => [],
    events: async () => [],
    seenEvents: new Map(),
    propose: () => undefined,
    ...overrides,
  };
}
