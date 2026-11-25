import type { ClockFormat } from "@/constants/preference";
import type { client } from "@/shared/lib/orpc";

import type { AssistantTool, ChangeAction, ChatRole, DiffKind, ProposalStatus } from "./constants";

export type Todo = Awaited<ReturnType<typeof client.todo.getAll>>[number];

export type NewTodo = Parameters<typeof client.todo.create>[0];

export type TodoUpdate = Parameters<typeof client.todo.update>[0];

export type List = Awaited<ReturnType<typeof client.list.getAll>>[number];

export type CalendarEvent = Awaited<ReturnType<typeof client.calendar.getEvents>>[number];

export type TimedEvent = CalendarEvent & { startsAt: Date; endsAt: Date };

export type NewEvent = Parameters<typeof client.calendarEvent.create>[0];

export type EventUpdate = Parameters<typeof client.calendarEvent.update>[0];

export type EventReply = Parameters<typeof client.calendarEvent.respond>[0];

export type RsvpResponse = EventReply["response"];

export type WritableCalendar = { id: string; name: string; isDefault: boolean };

export type Change =
  | { action: ChangeAction.CREATE_TASK; input: NewTodo }
  | { action: ChangeAction.UPDATE_TASK; todo: Todo; patch: Omit<TodoUpdate, "id"> }
  | { action: ChangeAction.COMPLETE_TASK; todo: Todo; done: boolean }
  | { action: ChangeAction.DELETE_TASK; todo: Todo }
  | { action: ChangeAction.CREATE_EVENT; input: NewEvent }
  | { action: ChangeAction.MOVE_EVENT; event: TimedEvent; startsAt: Date; endsAt: Date }
  | { action: ChangeAction.DELETE_EVENT; event: CalendarEvent }
  | {
      action: ChangeAction.RSVP_EVENT;
      event: CalendarEvent;
      response: RsvpResponse;
      previous: RsvpResponse | null;
    };

export type ProposalRow = {
  id: string;
  change: Change;
  kind: DiffKind;
  label: string;
  detail: string;
  clash: string | null;
  undoable: boolean;
};

export type RowResult = { ok: true } | { ok: false; error: string };

export type UndoStep = { rowId: string; run: () => Promise<unknown> };

export type Proposal = {
  id: string;
  summary: string;
  rows: ProposalRow[];
  selected: string[];
  status: ProposalStatus;
  results: Record<string, RowResult>;
  undo: UndoStep[];
  undoFailed: number;
};

export type AssistantData = {
  now: () => Date;
  dayStartHour: () => number;
  clock: () => ClockFormat;
  todos: () => Promise<Todo[]>;
  lists: () => Promise<List[]>;
  calendars: () => Promise<WritableCalendar[]>;
  events: (from: Date, to: Date) => Promise<CalendarEvent[]>;
  seenEvents: Map<string, CalendarEvent>;
  propose: (proposal: Proposal) => void;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  steps: AssistantTool[];
  proposalIds: string[];
};
