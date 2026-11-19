import type { calendar_v3 } from "@googleapis/calendar";
import { describe, expect, it } from "vitest";

import {
  CalendarAccessRole,
  CalendarEventStatus,
  CalendarResponseStatus,
  GOOGLE_CALENDAR,
} from "../../constants/calendar";
import { toCalendar, toEventChange } from "./calendar.mapper";

const timedEvent = (overrides: calendar_v3.Schema$Event = {}): calendar_v3.Schema$Event => ({
  id: "event-1",
  etag: '"3456"',
  status: "confirmed",
  updated: "2026-11-18T10:00:00.000Z",
  summary: "Standup",
  start: { dateTime: "2026-11-19T09:00:00+05:30", timeZone: "Asia/Kolkata" },
  end: { dateTime: "2026-11-19T09:15:00+05:30", timeZone: "Asia/Kolkata" },
  ...overrides,
});

const upserted = (event: calendar_v3.Schema$Event) => {
  const change = toEventChange(event);
  if (change.kind !== "UPSERT") throw new Error(`expected UPSERT, got ${change.kind}`);
  return change.event;
};

describe("toEventChange", () => {
  it("maps a timed event", () => {
    const event = upserted(
      timedEvent({ description: "Daily sync", location: "Room 4", htmlLink: "https://g.co/e" }),
    );
    expect(event).toMatchObject({
      externalId: "event-1",
      etag: '"3456"',
      externalUpdatedAt: new Date("2026-11-18T10:00:00.000Z"),
      status: CalendarEventStatus.CONFIRMED,
      title: "Standup",
      description: "Daily sync",
      location: "Room 4",
      htmlLink: "https://g.co/e",
      isAllDay: false,
      startsAt: new Date("2026-11-19T03:30:00.000Z"),
      endsAt: new Date("2026-11-19T03:45:00.000Z"),
      startDate: null,
      endDate: null,
      timeZone: "Asia/Kolkata",
      recurringEventId: null,
      isBusy: true,
      attendees: [],
      responseStatus: null,
    });
  });

  it("keeps all-day dates as dates with an exclusive end", () => {
    const event = upserted(
      timedEvent({ start: { date: "2026-11-20" }, end: { date: "2026-11-21" } }),
    );
    expect(event).toMatchObject({
      isAllDay: true,
      startDate: "2026-11-20",
      endDate: "2026-11-21",
      startsAt: null,
      endsAt: null,
      timeZone: null,
    });
  });

  it("turns a cancelled event into a delete", () => {
    expect(toEventChange({ id: "event-1", status: "cancelled" })).toEqual({
      kind: "DELETE",
      externalId: "event-1",
    });
  });

  it("stores a missing title as empty", () => {
    expect(upserted(timedEvent({ summary: undefined })).title).toBe("");
  });

  it("prefers the hangout link for the conference url", () => {
    const event = upserted(
      timedEvent({
        hangoutLink: "https://meet.google.com/abc",
        conferenceData: { entryPoints: [{ entryPointType: "video", uri: "https://zoom.us/j/1" }] },
      }),
    );
    expect(event.conferenceUrl).toBe("https://meet.google.com/abc");
  });

  it("falls back to the video entry point for the conference url", () => {
    const event = upserted(
      timedEvent({
        conferenceData: {
          entryPoints: [
            { entryPointType: "phone", uri: "tel:+1" },
            { entryPointType: "video", uri: "https://zoom.us/j/1" },
          ],
        },
      }),
    );
    expect(event.conferenceUrl).toBe("https://zoom.us/j/1");
  });

  it("maps attendees and the user's own response", () => {
    const event = upserted(
      timedEvent({
        attendees: [
          {
            email: "boss@work.com",
            displayName: "Boss",
            organizer: true,
            responseStatus: "accepted",
          },
          { email: "me@gmail.com", self: true, responseStatus: "tentative" },
          { displayName: "No email", responseStatus: "accepted" },
          { email: "new@work.com", responseStatus: "somethingNew" },
        ],
      }),
    );
    expect(event.attendees).toEqual([
      {
        email: "boss@work.com",
        name: "Boss",
        responseStatus: CalendarResponseStatus.ACCEPTED,
        isOrganizer: true,
        isSelf: false,
      },
      {
        email: "me@gmail.com",
        name: null,
        responseStatus: CalendarResponseStatus.TENTATIVE,
        isOrganizer: false,
        isSelf: true,
      },
      {
        email: "new@work.com",
        name: null,
        responseStatus: CalendarResponseStatus.NEEDS_ACTION,
        isOrganizer: false,
        isSelf: false,
      },
    ]);
    expect(event.responseStatus).toBe(CalendarResponseStatus.TENTATIVE);
  });

  it("marks transparent events as free", () => {
    expect(upserted(timedEvent({ transparency: "transparent" })).isBusy).toBe(false);
  });

  it("maps tentative events", () => {
    expect(upserted(timedEvent({ status: "tentative" })).status).toBe(
      CalendarEventStatus.TENTATIVE,
    );
  });

  it("keeps the recurring event id of an occurrence", () => {
    expect(upserted(timedEvent({ recurringEventId: "series-1" })).recurringEventId).toBe(
      "series-1",
    );
  });

  it("skips events without an id, etag, update time or times", () => {
    expect(toEventChange(timedEvent({ id: undefined }))).toEqual({ kind: "SKIP" });
    expect(toEventChange(timedEvent({ etag: undefined }))).toEqual({ kind: "SKIP" });
    expect(toEventChange(timedEvent({ updated: undefined }))).toEqual({ kind: "SKIP" });
    expect(toEventChange(timedEvent({ start: {} }))).toEqual({ kind: "SKIP" });
    expect(toEventChange(timedEvent({ start: { date: "2026-11-20" } }))).toEqual({
      kind: "SKIP",
    });
  });
});

describe("toCalendar", () => {
  it("maps a calendar list entry", () => {
    expect(
      toCalendar({
        id: "me@gmail.com",
        summary: "me@gmail.com",
        backgroundColor: "#9fe1e7",
        timeZone: "Asia/Kolkata",
        accessRole: "owner",
        primary: true,
      }),
    ).toEqual({
      externalId: "me@gmail.com",
      name: "me@gmail.com",
      color: "#9fe1e7",
      timeZone: "Asia/Kolkata",
      accessRole: CalendarAccessRole.OWNER,
      isPrimary: true,
    });
  });

  it("prefers the user's own name for the calendar", () => {
    expect(
      toCalendar({ id: "c1", summary: "Team", summaryOverride: "Work", accessRole: "reader" })
        ?.name,
    ).toBe("Work");
  });

  it("maps every access role", () => {
    const roleOf = (accessRole: string) => toCalendar({ id: "c1", accessRole })?.accessRole;
    expect(roleOf("owner")).toBe(CalendarAccessRole.OWNER);
    expect(roleOf("writer")).toBe(CalendarAccessRole.WRITER);
    expect(roleOf("reader")).toBe(CalendarAccessRole.READER);
    expect(roleOf("freeBusyReader")).toBe(CalendarAccessRole.FREE_BUSY);
  });

  it("falls back to the default colour and the id as the name", () => {
    expect(toCalendar({ id: "c1", accessRole: "reader" })).toMatchObject({
      name: "c1",
      color: GOOGLE_CALENDAR.DEFAULT_COLOR,
      timeZone: null,
      isPrimary: false,
    });
  });

  it("skips entries without an id or a known access role", () => {
    expect(toCalendar({ accessRole: "owner" })).toBeNull();
    expect(toCalendar({ id: "c1" })).toBeNull();
    expect(toCalendar({ id: "c1", accessRole: "none" })).toBeNull();
  });
});
