import { describe, expect, it, vi } from "vitest";

import { CalendarResponseStatus } from "@/constants/calendar";

import { ChangeAction, DiffKind } from "../constants";
import type { Change, ProposalRow, TimedEvent } from "../types";
import { applyChanges, undoChanges, type ChangeApi } from "./apply";
import { at, event, todo } from "./test-fixtures";

function fakeApi(failing: Partial<Record<keyof ChangeApi, string>> = {}) {
  const calls: string[] = [];
  const record =
    <T>(name: keyof ChangeApi, result: T) =>
    async (input: object) => {
      calls.push(`${name} ${JSON.stringify(input)}`);
      const failure = failing[name];
      if (failure) throw new Error(failure);
      return result;
    };
  const api: ChangeApi = {
    createTodo: vi.fn(record("createTodo", { id: "new-todo" })),
    updateTodo: vi.fn(record("updateTodo", {})),
    toggleTodo: vi.fn(record("toggleTodo", {})),
    deleteTodo: vi.fn(record("deleteTodo", {})),
    createEvent: vi.fn(record("createEvent", { id: "new-event" })),
    updateEvent: vi.fn(record("updateEvent", {})),
    deleteEvent: vi.fn(record("deleteEvent", {})),
    respond: vi.fn(record("respond", {})),
  };
  return { api, calls };
}

const row = (change: Change): ProposalRow => ({
  id: crypto.randomUUID(),
  change,
  kind: DiffKind.CHANGE,
  label: "",
  detail: "",
  clash: null,
  undoable: true,
});

const task = todo({ id: "t1", text: "Write report", priority: 3, dueOn: "2026-11-27" });

const timed: TimedEvent = {
  ...event({ id: "e1", title: "Standup" }),
  startsAt: at(26, 9),
  endsAt: at(26, 9, 30),
};

describe("applyChanges", () => {
  it("runs each change and keeps undo steps in order", async () => {
    const { api, calls } = fakeApi();
    const rows = [
      row({ action: ChangeAction.UPDATE_TASK, todo: task, patch: { priority: 1 } }),
      row({ action: ChangeAction.CREATE_TASK, input: { text: "Call mum" } }),
    ];
    const { results, undo } = await applyChanges(rows, api);
    expect(Object.values(results)).toEqual([{ ok: true }, { ok: true }]);
    expect(calls).toEqual([
      'updateTodo {"id":"t1","priority":1}',
      'createTodo {"text":"Call mum"}',
    ]);

    calls.length = 0;
    const failed = await undoChanges(undo);
    expect(failed).toEqual([]);
    expect(calls).toEqual(['deleteTodo {"id":"new-todo"}', 'updateTodo {"id":"t1","priority":3}']);
  });

  it("keeps going after a failure and reports it per row", async () => {
    const { api } = fakeApi({ deleteEvent: "Event not found" });
    const rows = [
      row({ action: ChangeAction.DELETE_EVENT, event: timed }),
      row({ action: ChangeAction.COMPLETE_TASK, todo: task, done: true }),
    ];
    const { results, undo } = await applyChanges(rows, api);
    expect(Object.values(results)).toEqual([{ ok: false, error: "Event not found" }, { ok: true }]);
    expect(undo.map((step) => step.rowId)).toEqual([rows[1]?.id]);
  });

  it("recreates a deleted task with the same fields on undo", async () => {
    const { api, calls } = fakeApi();
    const done = { ...task, completed: true };
    const { undo } = await applyChanges(
      [row({ action: ChangeAction.DELETE_TASK, todo: done })],
      api,
    );
    calls.length = 0;
    await undoChanges(undo);
    expect(calls).toEqual([
      `createTodo ${JSON.stringify({ text: "Write report", listId: task.listId, dueOn: "2026-11-27", priority: 3 })}`,
      'toggleTodo {"id":"new-todo","completed":true}',
    ]);
  });

  it("moves events back and only restores earlier replies", async () => {
    const { api, calls } = fakeApi();
    const { undo } = await applyChanges(
      [
        row({
          action: ChangeAction.MOVE_EVENT,
          event: timed,
          startsAt: at(26, 11),
          endsAt: at(26, 11, 30),
        }),
        row({
          action: ChangeAction.RSVP_EVENT,
          event: timed,
          response: CalendarResponseStatus.DECLINED,
          previous: null,
        }),
      ],
      api,
    );
    expect(undo).toHaveLength(1);
    calls.length = 0;
    await undoChanges(undo);
    expect(calls).toEqual([
      `updateEvent ${JSON.stringify({ id: "e1", times: { startsAt: at(26, 9), endsAt: at(26, 9, 30) } })}`,
    ]);
  });

  it("reports undo steps that fail", async () => {
    const { api } = fakeApi();
    const { undo } = await applyChanges(
      [
        row({
          action: ChangeAction.CREATE_EVENT,
          input: { title: "Gym", times: { startDate: "2026-11-26", endDate: "2026-11-27" } },
        }),
      ],
      api,
    );
    const broken = fakeApi({ deleteEvent: "Gone" });
    const step = undo[0];
    if (!step) throw new Error("no undo step");
    const failed = await undoChanges([
      { rowId: step.rowId, run: () => broken.api.deleteEvent({ id: "new-event" }) },
    ]);
    expect(failed).toEqual([step.rowId]);
  });
});
