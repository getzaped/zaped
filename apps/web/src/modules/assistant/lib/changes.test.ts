import { describe, expect, it } from "vitest";

import { CalendarResponseStatus } from "@/constants/calendar";
import { ClockFormat } from "@/constants/preference";

import { ChangeAction, DiffKind } from "../constants";
import type { CalendarEvent } from "../types";
import { buildProposal, parseProposal, timedDays, type ProposalContext } from "./changes";
import { LIST, at, event, todo } from "./test-fixtures";

const report = todo({ text: "Write report", priority: 3 });
const review = todo({ text: "Review PR", scheduledAt: at(26, 10), duration: 30 });
const standup = event({
  title: "Standup",
  startsAt: at(26, 9),
  endsAt: at(26, 9, 30),
  isEditable: true,
});
const invite = event({
  title: "Board meeting",
  startsAt: at(26, 15),
  endsAt: at(26, 16),
  isEditable: false,
  canRespond: true,
  responseStatus: CalendarResponseStatus.NEEDS_ACTION,
  attendees: [],
});

function context(overrides: Partial<ProposalContext> = {}): ProposalContext {
  const seen: [string, CalendarEvent][] = [
    [standup.id, standup],
    [invite.id, invite],
  ];
  return {
    now: at(25, 12),
    clock: ClockFormat.H24,
    todos: [report, review],
    lists: [LIST],
    calendars: [{ id: "cal-1", name: "Work", isDefault: true }],
    seenEvents: new Map(seen),
    busyEvents: [standup, invite],
    ...overrides,
  };
}

function build(changes: object[], overrides: Partial<ProposalContext> = {}) {
  const parsed = parseProposal({ summary: "Plan Thursday", changes });
  if (!parsed.ok) return { ok: false as const, errors: parsed.errors };
  return buildProposal(parsed.parsed, context(overrides));
}

const rowsOf = (changes: object[]) => {
  const built = build(changes);
  if (!built.ok) throw new Error(built.errors.join("\n"));
  return built.proposal.rows;
};

describe("parseProposal", () => {
  it("reports bad times and unknown actions with their position", () => {
    const parsed = parseProposal({
      summary: "x",
      changes: [
        { action: ChangeAction.CREATE_TASK, title: "A", start: "tomorrow 3pm" },
        { action: "launch_rockets" },
      ],
    });
    expect(parsed.ok).toBe(false);
    if (parsed.ok) return;
    expect(parsed.errors[0]).toContain("changes[0].start");
    expect(parsed.errors[1]).toContain("changes[1]");
  });

  it("ignores null and empty optional fields", () => {
    const parsed = parseProposal({
      summary: "x",
      changes: [{ action: ChangeAction.CREATE_TASK, title: "A", start: null, listId: "" }],
    });
    expect(parsed.ok).toBe(true);
  });

  it("finds the days that timed changes touch", () => {
    const parsed = parseProposal({
      summary: "x",
      changes: [
        { action: ChangeAction.CREATE_TASK, title: "A", start: "2026-11-27 10:00" },
        { action: ChangeAction.UPDATE_TASK, taskId: report.id, start: "2026-11-26 14:00" },
      ],
    });
    if (!parsed.ok) throw new Error("parse failed");
    expect(timedDays(parsed.parsed)).toEqual({ from: at(26, 0), to: at(28, 0) });
  });
});

describe("buildProposal", () => {
  it("schedules a task with a before and after label and keeps all rows selected", () => {
    const built = build([
      {
        action: ChangeAction.UPDATE_TASK,
        taskId: report.id,
        start: "2026-11-26 14:00",
        minutes: 60,
      },
    ]);
    if (!built.ok) throw new Error(built.errors.join());
    const [row] = built.proposal.rows;
    expect(row).toMatchObject({
      kind: DiffKind.MOVE,
      label: "Write report",
      detail: "Unscheduled → Tomorrow 14:00–15:00",
      clash: null,
      undoable: true,
    });
    expect(built.proposal.selected).toEqual([row?.id]);
  });

  it("flags clashes with busy events and scheduled tasks but not the item being moved", () => {
    const rows = rowsOf([
      { action: ChangeAction.CREATE_TASK, title: "Deep work", start: "2026-11-26 09:15" },
      { action: ChangeAction.UPDATE_TASK, taskId: review.id, start: "2026-11-26 10:15" },
      { action: ChangeAction.CREATE_TASK, title: "Calls", start: "2026-11-26 10:00" },
    ]);
    expect(rows.map((row) => row.clash)).toEqual(["Standup", null, null]);
  });

  it("rejects unknown ids, unseen events and duplicate targets", () => {
    const unknown = build([{ action: ChangeAction.DELETE_TASK, taskId: "nope" }]);
    expect(unknown.ok).toBe(false);
    const unseen = build([{ action: ChangeAction.DELETE_EVENT, eventId: "evt-unseen" }]);
    expect(unseen.ok).toBe(false);
    const twice = build([
      { action: ChangeAction.UPDATE_TASK, taskId: report.id, priority: 1 },
      { action: ChangeAction.DELETE_TASK, taskId: report.id },
    ]);
    expect(twice.ok).toBe(false);
  });

  it("refuses to move or delete events the user can't edit", () => {
    const moved = build([
      {
        action: ChangeAction.MOVE_EVENT,
        eventId: invite.id,
        start: "2026-11-26 17:00",
        end: "2026-11-26 18:00",
      },
    ]);
    expect(moved.ok).toBe(false);
    if (moved.ok) return;
    expect(moved.errors[0]).toContain("can't be changed");
  });

  it("marks event deletes and first replies as impossible to undo", () => {
    const rows = rowsOf([
      { action: ChangeAction.DELETE_EVENT, eventId: standup.id },
      { action: ChangeAction.RSVP_EVENT, eventId: invite.id, response: "declined" },
    ]);
    expect(rows.map((row) => [row.kind, row.undoable])).toEqual([
      [DiffKind.REMOVE, false],
      [DiffKind.CHANGE, false],
    ]);
    expect(rows[1]?.detail).toBe("Reply: No reply → Not going");
  });

  it("allows undoing a reply that changes an earlier answer", () => {
    const accepted = event({
      title: "Lunch",
      canRespond: true,
      responseStatus: CalendarResponseStatus.ACCEPTED,
    });
    const built = build(
      [{ action: ChangeAction.RSVP_EVENT, eventId: accepted.id, response: "tentative" }],
      { seenEvents: new Map([[accepted.id, accepted]]) },
    );
    if (!built.ok) throw new Error(built.errors.join());
    expect(built.proposal.rows[0]?.undoable).toBe(true);
  });

  it("needs a writable calendar to create events", () => {
    const built = build(
      [
        {
          action: ChangeAction.CREATE_EVENT,
          title: "Gym",
          start: "2026-11-26 18:00",
          end: "2026-11-26 19:00",
        },
      ],
      { calendars: [] },
    );
    expect(built.ok).toBe(false);
  });

  it("creates all-day events with an exclusive end date", () => {
    const rows = rowsOf([
      {
        action: ChangeAction.CREATE_EVENT,
        title: "Offsite",
        day: "2026-11-27",
        lastDay: "2026-11-28",
      },
    ]);
    const change = rows[0]?.change;
    expect(change?.action === ChangeAction.CREATE_EVENT && change.input.times).toEqual({
      startDate: "2026-11-27",
      endDate: "2026-11-29",
    });
    expect(rows[0]?.detail).toBe("Fri 27 Nov · All day · Work");
  });

  it("rejects updates that change nothing", () => {
    const built = build([{ action: ChangeAction.UPDATE_TASK, taskId: report.id, priority: 3 }]);
    expect(built.ok).toBe(false);
  });

  it("describes priority and due date changes together", () => {
    const rows = rowsOf([
      { action: ChangeAction.UPDATE_TASK, taskId: report.id, priority: 1, dueDay: "2026-11-27" },
    ]);
    expect(rows[0]).toMatchObject({
      kind: DiffKind.CHANGE,
      detail: "Due Fri 27 Nov · P3 → P1",
    });
  });
});
