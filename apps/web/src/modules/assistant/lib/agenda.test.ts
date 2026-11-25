import { describe, expect, it } from "vitest";

import type { AssistantData, CalendarEvent, List, Todo } from "../types";
import { agendaArgs, describeEvent, freeTime, openTasks, tasksBetween } from "./agenda";
import { runTool } from "./tools";

const at = (day: number, hour: number, minute = 0) => new Date(2026, 10, day, hour, minute);

const LIST: List = {
  id: "list-work",
  name: "Work",
  color: "#000000",
  isInbox: false,
  createdAt: at(1, 9),
};

function todo(overrides: Partial<Todo>): Todo {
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

function event(overrides: Partial<CalendarEvent>): CalendarEvent {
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

const day = at(26, 0);

describe("freeTime", () => {
  it("finds gaps around overlapping events and scheduled tasks", () => {
    const gaps = freeTime({
      day,
      minMinutes: 30,
      now: at(25, 12),
      dayStartHour: 9,
      events: [
        event({ startsAt: at(26, 10), endsAt: at(26, 11) }),
        event({ startsAt: at(26, 10, 30), endsAt: at(26, 12) }),
      ],
      todos: [todo({ scheduledAt: at(26, 14), duration: 90 })],
    });
    expect(gaps).toEqual([
      { start: "09:00", end: "10:00", minutes: 60 },
      { start: "12:00", end: "14:00", minutes: 120 },
      { start: "15:30", end: "22:00", minutes: 390 },
    ]);
  });

  it("ignores all-day events, free events and finished tasks", () => {
    const gaps = freeTime({
      day,
      minMinutes: 5,
      now: at(25, 12),
      dayStartHour: 20,
      events: [
        event({ isAllDay: true, startDate: "2026-11-26", endDate: "2026-11-27" }),
        event({ startsAt: at(26, 20), endsAt: at(26, 21), isBusy: false }),
      ],
      todos: [todo({ scheduledAt: at(26, 21), completed: true })],
    });
    expect(gaps).toEqual([{ start: "20:00", end: "22:00", minutes: 120 }]);
  });

  it("starts today from the next quarter hour and drops short gaps", () => {
    const gaps = freeTime({
      day,
      minMinutes: 60,
      now: at(26, 16, 5),
      dayStartHour: 8,
      events: [event({ startsAt: at(26, 17), endsAt: at(26, 21, 30) })],
      todos: [],
    });
    expect(gaps).toEqual([]);
  });
});

describe("agendaArgs", () => {
  it("accepts a range within the limit", () => {
    expect(agendaArgs.safeParse({ fromDay: "2026-11-26", toDay: "2026-12-09" }).success).toBe(true);
  });

  it("rejects ranges that are too long, reversed or not dates", () => {
    expect(agendaArgs.safeParse({ fromDay: "2026-11-26", toDay: "2026-12-10" }).success).toBe(
      false,
    );
    expect(agendaArgs.safeParse({ fromDay: "2026-11-26", toDay: "2026-11-25" }).success).toBe(
      false,
    );
    expect(agendaArgs.safeParse({ fromDay: "2026-02-30", toDay: "2026-03-01" }).success).toBe(
      false,
    );
  });
});

describe("tasks", () => {
  const todos = [
    todo({ text: "Scheduled", scheduledAt: at(26, 9) }),
    todo({ text: "Due", dueOn: "2026-11-27" }),
    todo({ text: "Later", dueOn: "2026-11-28" }),
    todo({ text: "Backlog" }),
    todo({ text: "Done", completed: true }),
  ];

  it("keeps tasks scheduled or due inside the range", () => {
    const found = tasksBetween(todos, at(26, 0), at(28, 0)).map((item) => item.text);
    expect(found).toEqual(["Scheduled", "Due"]);
  });

  it("lists open tasks without a time", () => {
    expect(openTasks(todos).map((item) => item.text)).toEqual(["Due", "Later", "Backlog"]);
  });
});

describe("describeEvent", () => {
  it("formats timed events in local time and all-day events by inclusive day", () => {
    expect(describeEvent(event({ startsAt: at(26, 9), endsAt: at(26, 10) }))).toMatchObject({
      start: "2026-11-26 09:00",
      end: "2026-11-26 10:00",
    });
    expect(
      describeEvent(event({ isAllDay: true, startDate: "2026-11-26", endDate: "2026-11-28" })),
    ).toMatchObject({ allDay: true, firstDay: "2026-11-26", lastDay: "2026-11-27" });
  });
});

describe("runTool", () => {
  const data: AssistantData = {
    now: () => at(25, 12),
    dayStartHour: () => 9,
    todos: async () => [todo({ text: "Write report", dueOn: "2026-11-26", priority: 1 })],
    lists: async () => [LIST],
    events: async () => [],
  };

  it("answers bad arguments with an error instead of throwing", async () => {
    const { result } = await runTool("get_agenda", { fromDay: "tomorrow" }, data);
    expect(result).toHaveProperty("error");
  });

  it("rejects unknown tools", async () => {
    const { tool, result } = await runTool("delete_everything", {}, data);
    expect(tool).toBeNull();
    expect(result).toHaveProperty("error");
  });

  it("returns tasks with list names and priorities", async () => {
    const { result } = await runTool(
      "get_agenda",
      { fromDay: "2026-11-26", toDay: "2026-11-26" },
      data,
    );
    expect(result).toMatchObject({
      events: [],
      tasks: [{ title: "Write report", list: "Work", priority: "P1 (high)", due: "2026-11-26" }],
    });
  });
});
