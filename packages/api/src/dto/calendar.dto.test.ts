import { describe, expect, it } from "vitest";

import { CALENDAR_ERRORS } from "../constants/calendar";
import { calendarEventRangeInput, completeConnectInput } from "./calendar.dto";

const week = {
  from: "2026-11-15T18:30:00.000Z",
  to: "2026-11-22T18:30:00.000Z",
  fromDay: "2026-11-16",
  toDay: "2026-11-23",
};

const messageOf = (input: object) =>
  calendarEventRangeInput.safeParse(input).error?.issues[0]?.message;

describe("calendarEventRangeInput", () => {
  it("accepts a week and turns the instants into dates", () => {
    expect(calendarEventRangeInput.parse(week)).toEqual({
      ...week,
      from: new Date(week.from),
      to: new Date(week.to),
    });
  });

  it("accepts 62 days", () => {
    expect(
      calendarEventRangeInput.safeParse({
        from: "2026-11-01T00:00:00.000Z",
        to: "2027-01-02T00:00:00.000Z",
        fromDay: "2026-11-01",
        toDay: "2027-01-02",
      }).success,
    ).toBe(true);
  });

  it("rejects a range longer than 62 days", () => {
    expect(messageOf({ ...week, to: "2027-02-01T00:00:00.000Z" })).toBe(
      CALENDAR_ERRORS.RANGE_TOO_LONG,
    );
    expect(messageOf({ ...week, toDay: "2027-02-01" })).toBe(CALENDAR_ERRORS.RANGE_TOO_LONG);
  });

  it("rejects a range that ends before it starts", () => {
    expect(messageOf({ ...week, to: week.from })).toBe(CALENDAR_ERRORS.RANGE_EMPTY);
    expect(messageOf({ ...week, toDay: week.fromDay })).toBe(CALENDAR_ERRORS.RANGE_EMPTY);
  });
});

describe("completeConnectInput", () => {
  it("requires the state to be an id", () => {
    expect(completeConnectInput.safeParse({ state: "not-an-id", code: "code-1" }).success).toBe(
      false,
    );
  });
});
