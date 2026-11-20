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

beforeEach(() => {
  vi.restoreAllMocks();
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
});
