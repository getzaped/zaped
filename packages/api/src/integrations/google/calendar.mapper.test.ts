import type { calendar_v3 } from "@googleapis/calendar";
import { describe, expect, it } from "vitest";

import {
  CalendarAccessRole,
  CalendarEventStatus,
  CalendarResponseStatus,
  GOOGLE_CALENDAR,
} from "../../constants/calendar";
import {
  toCalendars,
  toEvent,
  toEventChanges,
  toGoogleEvent,
  withSelfResponse,
} from "./calendar.mapper";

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
  const [first] = toEventChanges([event]).upserts;
  if (!first) throw new Error("expected the event to be saved");
  return first;
};

const isSkipped = (event: calendar_v3.Schema$Event) =>
  toEventChanges([event]).upserts.length === 0 && toEventChanges([event]).deletes.length === 0;

describe("toEventChanges", () => {
  it("maps a timed event", () => {
    const event = upserted(
      timedEvent({ description: "Daily sync", location: "Room 4", htmlLink: "https://g.co/e" }),
    );
    expect(event).toEqual({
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
      timeZone: "Asia/Kolkata",
      isBusy: true,
      attendees: [],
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
    });
    expect(event).not.toHaveProperty("startsAt");
    expect(event.timeZone).toBeUndefined();
  });

  it("splits a page into saves and deletes", () => {
    expect(
      toEventChanges([
        timedEvent({ id: "kept" }),
        { id: "gone", status: "cancelled" },
        timedEvent({ id: "broken", etag: undefined }),
      ]),
    ).toMatchObject({
      upserts: [{ externalId: "kept" }],
      deletes: ["gone"],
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
    expect(isSkipped(timedEvent({ id: undefined }))).toBe(true);
    expect(isSkipped(timedEvent({ etag: undefined }))).toBe(true);
    expect(isSkipped(timedEvent({ updated: undefined }))).toBe(true);
    expect(isSkipped(timedEvent({ start: {} }))).toBe(true);
    expect(isSkipped(timedEvent({ start: { date: "2026-11-20" } }))).toBe(true);
  });
});

describe("toCalendars", () => {
  it("maps a calendar list entry", () => {
    expect(
      toCalendars([
        {
          id: "me@gmail.com",
          summary: "me@gmail.com",
          backgroundColor: "#9fe1e7",
          timeZone: "Asia/Kolkata",
          accessRole: "owner",
          primary: true,
        },
      ]),
    ).toEqual([
      {
        externalId: "me@gmail.com",
        name: "me@gmail.com",
        color: "#9fe1e7",
        timeZone: "Asia/Kolkata",
        accessRole: CalendarAccessRole.OWNER,
        isPrimary: true,
      },
    ]);
  });

  it("prefers the user's own name for the calendar", () => {
    const [entry] = toCalendars([
      { id: "c1", summary: "Team", summaryOverride: "Work", accessRole: "reader" },
    ]);
    expect(entry?.name).toBe("Work");
  });

  it("maps every access role", () => {
    const roleOf = (accessRole: string) => toCalendars([{ id: "c1", accessRole }])[0]?.accessRole;
    expect(roleOf("owner")).toBe(CalendarAccessRole.OWNER);
    expect(roleOf("writer")).toBe(CalendarAccessRole.WRITER);
    expect(roleOf("reader")).toBe(CalendarAccessRole.READER);
    expect(roleOf("freeBusyReader")).toBe(CalendarAccessRole.FREE_BUSY);
  });

  it("falls back to the default colour and the id as the name", () => {
    const [entry] = toCalendars([{ id: "c1", accessRole: "reader" }]);
    expect(entry).toMatchObject({
      name: "c1",
      color: GOOGLE_CALENDAR.DEFAULT_COLOR,
      isPrimary: false,
    });
    expect(entry?.timeZone).toBeUndefined();
  });

  it("skips entries without an id or a known access role", () => {
    expect(
      toCalendars([{ accessRole: "owner" }, { id: "c1" }, { id: "c1", accessRole: "none" }]),
    ).toEqual([]);
  });
});

describe("toEvent", () => {
  it("maps one event", () => {
    expect(toEvent(timedEvent())).toMatchObject({ externalId: "event-1", title: "Standup" });
  });

  it("returns null for an event it can't save", () => {
    expect(toEvent({ id: "event-1" })).toBeNull();
  });
});

describe("toGoogleEvent", () => {
  it("builds a timed event and clears any all-day date", () => {
    expect(
      toGoogleEvent({
        title: "Review",
        description: "Notes",
        location: "Room 2",
        times: {
          startsAt: new Date("2026-11-21T09:00:00.000Z"),
          endsAt: new Date("2026-11-21T10:00:00.000Z"),
          timeZone: "Asia/Kolkata",
        },
      }),
    ).toEqual({
      summary: "Review",
      description: "Notes",
      location: "Room 2",
      start: { dateTime: "2026-11-21T09:00:00.000Z", timeZone: "Asia/Kolkata", date: null },
      end: { dateTime: "2026-11-21T10:00:00.000Z", timeZone: "Asia/Kolkata", date: null },
    });
  });

  it("builds an all-day event and clears any time", () => {
    expect(
      toGoogleEvent({ times: { startDate: "2026-11-21", endDate: "2026-11-22" } }),
    ).toMatchObject({
      start: { date: "2026-11-21", dateTime: null, timeZone: null },
      end: { date: "2026-11-22", dateTime: null, timeZone: null },
    });
  });

  it("leaves out fields that aren't changing", () => {
    expect(toGoogleEvent({ title: "Renamed" })).toEqual({
      summary: "Renamed",
      description: undefined,
      location: undefined,
    });
  });
});

describe("withSelfResponse", () => {
  it("returns null when the user isn't on the guest list", () => {
    expect(
      withSelfResponse(
        { etag: '"1"', attendees: [{ email: "x@y.z", responseStatus: "accepted" }] },
        CalendarResponseStatus.DECLINED,
      ),
    ).toBeNull();
    expect(withSelfResponse({ etag: '"1"' }, CalendarResponseStatus.DECLINED)).toBeNull();
  });
});
