import { OAuth2Client } from "google-auth-library";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GOOGLE_CALENDAR, GoogleCalendarErrorReason } from "../../constants/calendar";
import { GoogleCalendarClient } from "./calendar.client";
import { GoogleCalendarError } from "./calendar.error";

const events = {
  get: vi.fn(async () => ({ data: { id: "event-1" } })),
  insert: vi.fn(async () => ({ data: { id: "event-1" } })),
  patch: vi.fn(async () => ({ data: { id: "event-1" } })),
  delete: vi.fn(async () => ({ data: "" })),
};

vi.mock("@googleapis/calendar", () => ({
  calendar: () => ({ events }),
}));

const google = new GoogleCalendarClient();
const client = new OAuth2Client();
const ifMatch = { headers: { [GOOGLE_CALENDAR.IF_MATCH_HEADER]: '"etag-1"' } };

beforeEach(() => {
  vi.clearAllMocks();
});

describe("GoogleCalendarClient writes", () => {
  it("inserts an event and notifies guests", async () => {
    await expect(google.insertEvent(client, "primary", { summary: "Review" })).resolves.toEqual({
      id: "event-1",
    });
    expect(events.insert).toHaveBeenCalledWith({
      calendarId: "primary",
      requestBody: { summary: "Review" },
      sendUpdates: GOOGLE_CALENDAR.SEND_UPDATES,
    });
  });

  it("patches only the version it last saw", async () => {
    await google.patchEvent(client, "primary", "event-1", '"etag-1"', { summary: "Renamed" });
    expect(events.patch).toHaveBeenCalledWith(
      {
        calendarId: "primary",
        eventId: "event-1",
        requestBody: { summary: "Renamed" },
        sendUpdates: GOOGLE_CALENDAR.SEND_UPDATES,
      },
      ifMatch,
    );
  });

  it("deletes only the version it last saw", async () => {
    await google.deleteEvent(client, "primary", "event-1", '"etag-1"');
    expect(events.delete).toHaveBeenCalledWith(
      { calendarId: "primary", eventId: "event-1", sendUpdates: GOOGLE_CALENDAR.SEND_UPDATES },
      ifMatch,
    );
  });

  it("turns a failed precondition into a conflict", async () => {
    events.patch.mockRejectedValueOnce({ response: { status: 412, data: {} } });
    const failed = google.patchEvent(client, "primary", "event-1", '"etag-1"', {});
    await expect(failed).rejects.toBeInstanceOf(GoogleCalendarError);
    await expect(failed).rejects.toMatchObject({ reason: GoogleCalendarErrorReason.CONFLICT });
  });
});
