import { ORPCError } from "@orpc/server";
import { closeDb, createDb } from "@zaped/db";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import { CalendarAccessRole, CalendarConnectionStatus } from "../constants/calendar";
import { Repository } from "../repositories/repository";
import { CalendarService } from "./calendar.service";

const db = createDb({ DATABASE_URL: "postgres://localhost:1/never-connected" });
const repository = new Repository(db);
const service = new CalendarService(
  repository.calendarConnection,
  repository.calendar,
  repository.calendarEvent,
  repository.preference,
);

const NOW = new Date("2026-11-20T00:00:00.000Z");

const connection = (id: string) => ({
  id,
  email: `${id}@gmail.com`,
  status: CalendarConnectionStatus.ACTIVE,
  lastError: null,
  lastSyncedAt: NOW,
  createdAt: NOW,
});

const calendar = (id: string, connectionId: string) => ({
  id,
  connectionId,
  name: id,
  color: "#039be5",
  accessRole: CalendarAccessRole.OWNER,
  isPrimary: false,
  isVisible: true,
});

const target = (id: string, accessRole = CalendarAccessRole.OWNER) => ({
  id,
  externalId: `${id}@group.calendar.google.com`,
  connectionId: "home",
  accessRole,
});

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(repository.calendar, "findDefaultWriteTarget").mockResolvedValue(undefined);
});

afterAll(async () => {
  await closeDb(db);
});

describe("CalendarService", () => {
  it("lists each connection with its own calendars", async () => {
    vi.spyOn(repository.calendarConnection, "listOwned").mockResolvedValue([
      connection("home"),
      connection("work"),
    ]);
    vi.spyOn(repository.calendar, "listOwned").mockResolvedValue([
      calendar("personal", "home"),
      calendar("team", "work"),
      calendar("holidays", "home"),
    ]);

    const connections = await service.getConnections("user-1");

    expect(connections.map((entry) => entry.calendars.map((item) => item.id))).toEqual([
      ["personal", "holidays"],
      ["team"],
    ]);
    expect(connections[0]).not.toHaveProperty("refreshToken");
    expect(connections[0]).not.toHaveProperty("accessToken");
  });

  it("changes the visibility of an owned calendar", async () => {
    const setVisibility = vi
      .spyOn(repository.calendar, "setVisibility")
      .mockResolvedValue({ ...calendar("team", "work"), isVisible: false });
    await service.setVisibility("user-1", { calendarId: "team", isVisible: false });
    expect(setVisibility).toHaveBeenCalledWith("user-1", "team", false);
  });

  it("rejects the visibility of a calendar the user does not own", async () => {
    vi.spyOn(repository.calendar, "setVisibility").mockResolvedValue(undefined);
    await expect(
      service.setVisibility("user-1", { calendarId: "team", isVisible: false }),
    ).rejects.toBeInstanceOf(ORPCError);
  });

  it("marks the calendar new events go to as the default", async () => {
    vi.spyOn(repository.calendarConnection, "listOwned").mockResolvedValue([connection("home")]);
    vi.spyOn(repository.calendar, "listOwned").mockResolvedValue([
      calendar("personal", "home"),
      calendar("holidays", "home"),
    ]);
    vi.spyOn(repository.calendar, "findDefaultWriteTarget").mockResolvedValue(target("personal"));

    const [home] = await service.getConnections("user-1");

    expect(home?.calendars.map((item) => [item.id, item.isDefault])).toEqual([
      ["personal", true],
      ["holidays", false],
    ]);
  });

  it("marks no default when no calendar can take new events", async () => {
    vi.spyOn(repository.calendarConnection, "listOwned").mockResolvedValue([connection("home")]);
    vi.spyOn(repository.calendar, "listOwned").mockResolvedValue([calendar("holidays", "home")]);
    const [home] = await service.getConnections("user-1");
    expect(home?.calendars.every((item) => !item.isDefault)).toBe(true);
  });
});

describe("CalendarService.setDefault", () => {
  it("saves a writable calendar as the default", async () => {
    vi.spyOn(repository.calendar, "findOwnedWriteTarget").mockResolvedValue(target("team"));
    const save = vi.spyOn(repository.preference, "setDefaultCalendar").mockResolvedValue();
    await expect(service.setDefault("user-1", { calendarId: "team" })).resolves.toEqual({
      calendarId: "team",
    });
    expect(save).toHaveBeenCalledWith("user-1", "team");
  });

  it("rejects a calendar the user does not have", async () => {
    vi.spyOn(repository.calendar, "findOwnedWriteTarget").mockResolvedValue(undefined);
    const save = vi.spyOn(repository.preference, "setDefaultCalendar");
    const failed = service.setDefault("user-1", { calendarId: "team" });
    await expect(failed).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(save).not.toHaveBeenCalled();
  });

  it("rejects a read-only calendar", async () => {
    vi.spyOn(repository.calendar, "findOwnedWriteTarget").mockResolvedValue(
      target("holidays", CalendarAccessRole.READER),
    );
    const save = vi.spyOn(repository.preference, "setDefaultCalendar");
    const failed = service.setDefault("user-1", { calendarId: "holidays" });
    await expect(failed).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(save).not.toHaveBeenCalled();
  });
});

describe("CalendarService.getEvents", () => {
  const row = (
    accessRole: CalendarAccessRole,
    attendees: { isSelf: boolean; isOrganizer: boolean }[],
  ) => ({
    id: `${accessRole}-${attendees.length}`,
    calendarId: "personal",
    externalId: "event-1",
    recurringEventId: null,
    etag: '"1"',
    externalUpdatedAt: NOW,
    status: "CONFIRMED",
    title: "Standup",
    description: null,
    location: null,
    conferenceUrl: null,
    htmlLink: null,
    isAllDay: false,
    startsAt: NOW,
    endsAt: NOW,
    startDate: null,
    endDate: null,
    timeZone: null,
    attendees: attendees.map((guest) => ({
      email: "x@gmail.com",
      name: null,
      responseStatus: "ACCEPTED",
      ...guest,
    })),
    responseStatus: null,
    isBusy: true,
    createdAt: NOW,
    updatedAt: NOW,
    userId: "user-1",
    calendarColor: "#039be5",
    calendarName: "Personal",
    calendarAccessRole: accessRole,
  });

  it("marks only events the user can change as editable", async () => {
    vi.spyOn(repository.calendarEvent, "listInRange").mockResolvedValue([
      row(CalendarAccessRole.OWNER, []),
      row(CalendarAccessRole.OWNER, [{ isSelf: true, isOrganizer: true }]),
      row(CalendarAccessRole.WRITER, [
        { isSelf: true, isOrganizer: false },
        { isSelf: false, isOrganizer: true },
      ]),
      row(CalendarAccessRole.READER, []),
    ]);
    const events = await service.getEvents("user-1", {
      from: NOW,
      to: NOW,
      fromDay: "2026-11-20",
      toDay: "2026-11-21",
    });
    expect(events.map((event) => event.isEditable)).toEqual([true, true, false, false]);
    expect(events.map((event) => event.canRespond)).toEqual([false, false, true, false]);
  });
});
