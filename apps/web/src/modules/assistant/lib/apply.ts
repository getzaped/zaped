import { ChangeAction, PROPOSAL_COPY } from "../constants";
import type {
  Change,
  EventReply,
  EventUpdate,
  NewEvent,
  NewTodo,
  ProposalRow,
  RowResult,
  Todo,
  TodoUpdate,
  UndoStep,
} from "../types";

export type ChangeApi = {
  createTodo: (input: NewTodo) => Promise<{ id: string }>;
  updateTodo: (input: TodoUpdate) => Promise<unknown>;
  toggleTodo: (input: { id: string; completed: boolean }) => Promise<unknown>;
  deleteTodo: (input: { id: string }) => Promise<unknown>;
  createEvent: (input: NewEvent) => Promise<{ id: string }>;
  updateEvent: (input: EventUpdate) => Promise<unknown>;
  deleteEvent: (input: { id: string }) => Promise<unknown>;
  respond: (input: EventReply) => Promise<unknown>;
};

type Undo = (() => Promise<unknown>) | null;

function previousValues(todo: Todo, patch: Omit<TodoUpdate, "id">): TodoUpdate {
  return {
    id: todo.id,
    ...("text" in patch ? { text: todo.text } : {}),
    ...("listId" in patch ? { listId: todo.listId } : {}),
    ...("dueOn" in patch ? { dueOn: todo.dueOn } : {}),
    ...("scheduledAt" in patch ? { scheduledAt: todo.scheduledAt } : {}),
    ...("duration" in patch ? { duration: todo.duration } : {}),
    ...("priority" in patch ? { priority: todo.priority } : {}),
  };
}

async function recreate(todo: Todo, api: ChangeApi) {
  const created = await api.createTodo({
    text: todo.text,
    listId: todo.listId,
    dueOn: todo.dueOn ?? undefined,
    scheduledAt: todo.scheduledAt ?? undefined,
    duration: todo.duration ?? undefined,
    priority: todo.priority ?? undefined,
  });
  if (todo.completed) await api.toggleTodo({ id: created.id, completed: true });
}

async function applyChange(change: Change, api: ChangeApi): Promise<Undo> {
  switch (change.action) {
    case ChangeAction.CREATE_TASK: {
      const created = await api.createTodo(change.input);
      return () => api.deleteTodo({ id: created.id });
    }
    case ChangeAction.UPDATE_TASK: {
      await api.updateTodo({ id: change.todo.id, ...change.patch });
      const previous = previousValues(change.todo, change.patch);
      return () => api.updateTodo(previous);
    }
    case ChangeAction.COMPLETE_TASK: {
      await api.toggleTodo({ id: change.todo.id, completed: change.done });
      return () => api.toggleTodo({ id: change.todo.id, completed: !change.done });
    }
    case ChangeAction.DELETE_TASK: {
      await api.deleteTodo({ id: change.todo.id });
      return () => recreate(change.todo, api);
    }
    case ChangeAction.CREATE_EVENT: {
      const created = await api.createEvent(change.input);
      return () => api.deleteEvent({ id: created.id });
    }
    case ChangeAction.MOVE_EVENT: {
      const { event } = change;
      await api.updateEvent({
        id: event.id,
        times: { startsAt: change.startsAt, endsAt: change.endsAt },
      });
      return () =>
        api.updateEvent({
          id: event.id,
          times: { startsAt: event.startsAt, endsAt: event.endsAt },
        });
    }
    case ChangeAction.DELETE_EVENT: {
      await api.deleteEvent({ id: change.event.id });
      return null;
    }
    case ChangeAction.RSVP_EVENT: {
      const { event } = change;
      await api.respond({ id: event.id, response: change.response });
      const { previous } = change;
      return previous ? () => api.respond({ id: event.id, response: previous }) : null;
    }
  }
}

const messageOf = (error: unknown) =>
  error instanceof Error && error.message ? error.message : PROPOSAL_COPY.FAILED;

export async function applyChanges(rows: ProposalRow[], api: ChangeApi) {
  const results: Record<string, RowResult> = {};
  const undo: UndoStep[] = [];
  for (const row of rows) {
    try {
      const run = await applyChange(row.change, api);
      results[row.id] = { ok: true };
      if (run) undo.push({ rowId: row.id, run });
    } catch (error) {
      results[row.id] = { ok: false, error: messageOf(error) };
    }
  }
  return { results, undo };
}

export async function undoChanges(steps: UndoStep[]) {
  const failed: string[] = [];
  for (const step of steps.toReversed()) {
    try {
      await step.run();
    } catch {
      failed.push(step.rowId);
    }
  }
  return failed;
}
