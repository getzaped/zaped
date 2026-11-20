import { describe, expect, it } from "vitest";

import { GoogleCalendarErrorReason } from "../../constants/calendar";
import { toGoogleCalendarError } from "./calendar.error";

const reasonOf = (status: number, data: unknown = {}) =>
  toGoogleCalendarError({ response: { status, data } }).reason;

describe("toGoogleCalendarError", () => {
  it("maps a dead refresh token to unauthorized", () => {
    expect(reasonOf(400, { error: "invalid_grant" })).toBe(GoogleCalendarErrorReason.UNAUTHORIZED);
  });

  it("keeps other bad requests unknown", () => {
    expect(reasonOf(400, { error: "invalid_request" })).toBe(GoogleCalendarErrorReason.UNKNOWN);
  });

  it("maps calendar statuses", () => {
    expect(reasonOf(401)).toBe(GoogleCalendarErrorReason.UNAUTHORIZED);
    expect(reasonOf(404)).toBe(GoogleCalendarErrorReason.NOT_FOUND);
    expect(reasonOf(410)).toBe(GoogleCalendarErrorReason.SYNC_TOKEN_EXPIRED);
    expect(reasonOf(412)).toBe(GoogleCalendarErrorReason.CONFLICT);
    expect(reasonOf(429)).toBe(GoogleCalendarErrorReason.RATE_LIMITED);
  });

  it("tells rate limits apart from forbidden", () => {
    const rateLimited = { error: { errors: [{ reason: "userRateLimitExceeded" }] } };
    const forbidden = { error: { errors: [{ reason: "forbidden" }] } };
    expect(reasonOf(403, rateLimited)).toBe(GoogleCalendarErrorReason.RATE_LIMITED);
    expect(reasonOf(403, forbidden)).toBe(GoogleCalendarErrorReason.FORBIDDEN);
  });

  it("treats errors without a response as unknown", () => {
    const error = toGoogleCalendarError(new Error("socket hang up"));
    expect(error.reason).toBe(GoogleCalendarErrorReason.UNKNOWN);
    expect(error.status).toBeNull();
  });
});
