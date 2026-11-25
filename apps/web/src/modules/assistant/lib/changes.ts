import { addDays, addMinutes, format, isValid, parse, startOfDay } from "date-fns";
import { z } from "zod";

import { CalendarResponseStatus } from "@/constants/calendar";
import type { ClockFormat } from "@/constants/preference";

import {
  AGENDA_FORMAT,
  AGENDA_LIMITS,
  CHANGE_COPY,
  ChangeAction,
  DiffKind,
  ProposalStatus,
  RSVP_LABELS,
  RsvpChoice,
} from "../constants";
import type {
  CalendarEvent,
  Change,
  List,
  NewEvent,
  NewTodo,
  Proposal,
  ProposalRow,
  RsvpResponse,
  Todo,
  WritableCalendar,
} from "../types";
import { dayField, durationOf, isScheduled, isTimed, toDay } from "./agenda";
import { formatter, type Formatter } from "./format";

const timeField = z.string().transform((value, context) => {
  const date = parse(value, AGENDA_FORMAT.TIME, new Date());
  if (!isValid(date) || format(date, AGENDA_FORMAT.TIME) !== value) {
    context.addIssue({ code: "custom", message: `${value} is not a YYYY-MM-DD HH:mm time` });
    return z.NEVER;
  }
  return date;
});

const minutesField = z
  .number()
  .int()
  .min(AGENDA_LIMITS.MIN_TASK_MINUTES)
  .max(AGENDA_LIMITS.MAX_TASK_MINUTES);

const priorityField = z.number().int().min(1).max(3);

const titleField = z.string().trim().min(1);

const changeArgs = z.discriminatedUnion("action", [
  z.object({
    action: z.literal(ChangeAction.CREATE_TASK),
    title: titleField,
    listId: z.string().optional(),
    dueDay: dayField.optional(),
    start: timeField.optional(),
    minutes: minutesField.optional(),
    priority: priorityField.optional(),
  }),
  z.object({
    action: z.literal(ChangeAction.UPDATE_TASK),
    taskId: z.string(),
    title: titleField.optional(),
    listId: z.string().optional(),
    dueDay: dayField.optional(),
    clearDueDay: z.boolean().optional(),
    start: timeField.optional(),
    unschedule: z.boolean().optional(),
    minutes: minutesField.optional(),
    priority: priorityField.optional(),
  }),
  z.object({
    action: z.literal(ChangeAction.COMPLETE_TASK),
    taskId: z.string(),
    done: z.boolean().default(true),
  }),
  z.object({ action: z.literal(ChangeAction.DELETE_TASK), taskId: z.string() }),
  z.object({
    action: z.literal(ChangeAction.CREATE_EVENT),
    title: titleField,
    start: timeField.optional(),
    end: timeField.optional(),
    day: dayField.optional(),
    lastDay: dayField.optional(),
    calendarId: z.string().optional(),
    location: z.string().optional(),
    description: z.string().optional(),
  }),
  z.object({
    action: z.literal(ChangeAction.MOVE_EVENT),
    eventId: z.string(),
    start: timeField,
    end: timeField,
  }),
  z.object({ action: z.literal(ChangeAction.DELETE_EVENT), eventId: z.string() }),
  z.object({
    action: z.literal(ChangeAction.RSVP_EVENT),
    eventId: z.string(),
    response: z.enum(RsvpChoice),
  }),
]);

type ChangeArgs = z.infer<typeof changeArgs>;

const proposalArgs = z.object({
  summary: z.string().trim().min(1),
  changes: z.array(z.unknown()).min(1).max(AGENDA_LIMITS.MAX_CHANGES),
});

const RSVP_RESPONSE: Record<RsvpChoice, RsvpResponse> = {
  [RsvpChoice.ACCEPTED]: CalendarResponseStatus.ACCEPTED,
  [RsvpChoice.TENTATIVE]: CalendarResponseStatus.TENTATIVE,
  [RsvpChoice.DECLINED]: CalendarResponseStatus.DECLINED,
};

const REPLIES = Object.values(RSVP_RESPONSE);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const withoutEmpty = (value: unknown) =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).filter(([, field]) => field !== null && field !== ""),
      )
    : value;

const issues = (error: z.ZodError, prefix: string) =>
  error.issues.map((issue) => `${prefix}${issue.path.join(".")}: ${issue.message}`);

export type ParsedProposal = { summary: string; changes: ChangeArgs[] };

export function parseProposal(
  args: unknown,
): { ok: true; parsed: ParsedProposal } | { ok: false; errors: string[] } {
  const outer = proposalArgs.safeParse(args);
  if (!outer.success) return { ok: false, errors: issues(outer.error, "") };
  const errors: string[] = [];
  const changes: ChangeArgs[] = [];
  outer.data.changes.forEach((raw, index) => {
    const change = changeArgs.safeParse(withoutEmpty(raw));
    if (change.success) changes.push(change.data);
    else errors.push(...issues(change.error, `changes[${index}].`));
  });
  if (errors.length) return { ok: false, errors };
  return { ok: true, parsed: { summary: outer.data.summary, changes } };
}

export function timedDays(parsed: ParsedProposal) {
  const days = parsed.changes.flatMap((change) =>
    "start" in change && change.start ? [startOfDay(change.start)] : [],
  );
  if (!days.length) return null;
  const sorted = days.toSorted((a, b) => a.getTime() - b.getTime());
  const first = sorted[0];
  const last = sorted.at(-1);
  if (!first || !last) return null;
  return { from: first, to: addDays(last, 1) };
}

export type ProposalContext = {
  now: Date;
  clock: ClockFormat;
  todos: Todo[];
  lists: List[];
  calendars: WritableCalendar[];
  seenEvents: Map<string, CalendarEvent>;
  busyEvents: CalendarEvent[];
};

type Span = { start: Date; end: Date };

type Resolved = Omit<ProposalRow, "id" | "clash"> & { span: Span | null; target: string | null };

class ChangeError extends Error {}

function resolver(context: ProposalContext, f: Formatter) {
  const todoOf = (id: string) => {
    const todo = context.todos.find((item) => item.id === id);
    if (!todo)
      throw new ChangeError(`No task with id ${id}. Use ids from get_agenda or get_open_tasks.`);
    return todo;
  };
  const eventOf = (id: string) => {
    const event = context.seenEvents.get(id);
    if (!event) throw new ChangeError(`Unknown event ${id}. Look it up with get_agenda first.`);
    return event;
  };
  const listOf = (id: string) => {
    const list = context.lists.find((item) => item.id === id);
    if (!list) throw new ChangeError(`No list with id ${id}. Use ids from get_lists.`);
    return list;
  };
  const editable = (event: CalendarEvent) => {
    if (!event.isEditable) throw new ChangeError(`"${event.title}" can't be changed by this user.`);
    return event;
  };
  const ordered = (start: Date, end: Date) => {
    if (end <= start) throw new ChangeError("The end must be after the start.");
    return { start, end };
  };

  const createTask = (
    change: Extract<ChangeArgs, { action: ChangeAction.CREATE_TASK }>,
  ): Resolved => {
    const list = change.listId ? listOf(change.listId) : null;
    const duration =
      change.minutes ?? (change.start ? AGENDA_LIMITS.DEFAULT_TASK_MINUTES : undefined);
    const input: NewTodo = {
      text: change.title,
      listId: list?.id,
      dueOn: change.dueDay ? toDay(change.dueDay) : undefined,
      scheduledAt: change.start,
      duration,
      priority: change.priority,
    };
    const span =
      change.start && duration
        ? { start: change.start, end: addMinutes(change.start, duration) }
        : null;
    const when = span
      ? f.span(span.start, span.end)
      : change.dueDay
        ? `${CHANGE_COPY.DUE} ${f.day(change.dueDay)}`
        : CHANGE_COPY.NEW_TASK;
    const detail = [when, change.priority ? f.priority(change.priority) : null, list?.name]
      .filter(Boolean)
      .join(" · ");
    return {
      change: { action: ChangeAction.CREATE_TASK, input },
      kind: DiffKind.ADD,
      label: change.title,
      detail,
      undoable: true,
      span,
      target: null,
    };
  };

  const updateTask = (
    change: Extract<ChangeArgs, { action: ChangeAction.UPDATE_TASK }>,
  ): Resolved => {
    const todo = todoOf(change.taskId);
    const patch: Extract<Change, { action: ChangeAction.UPDATE_TASK }>["patch"] = {};
    const details: string[] = [];
    let span: Span | null = null;

    if (change.start) {
      const minutes = change.minutes ?? durationOf(todo);
      patch.scheduledAt = change.start;
      if (change.minutes || !todo.duration) patch.duration = minutes;
      span = { start: change.start, end: addMinutes(change.start, minutes) };
      const before = todo.scheduledAt
        ? f.span(todo.scheduledAt, addMinutes(todo.scheduledAt, durationOf(todo)))
        : CHANGE_COPY.UNSCHEDULED;
      details.push(`${before} → ${f.span(span.start, span.end)}`);
    } else if (change.unschedule) {
      if (!todo.scheduledAt) throw new ChangeError(`"${todo.text}" isn't scheduled.`);
      patch.scheduledAt = null;
      details.push(`${f.span(todo.scheduledAt)} → ${CHANGE_COPY.UNSCHEDULED}`);
    } else if (change.minutes) {
      patch.duration = change.minutes;
      details.push(`${durationOf(todo)}m → ${change.minutes}m`);
    }
    if (change.dueDay) {
      patch.dueOn = toDay(change.dueDay);
      const after = f.day(change.dueDay);
      details.push(
        todo.dueOn
          ? `${CHANGE_COPY.DUE} ${f.dayKey(todo.dueOn)} → ${after}`
          : `${CHANGE_COPY.DUE} ${after}`,
      );
    } else if (change.clearDueDay && todo.dueOn) {
      patch.dueOn = null;
      details.push(`${CHANGE_COPY.DUE} ${f.dayKey(todo.dueOn)} → ${CHANGE_COPY.NO_DUE}`);
    }
    if (change.priority && change.priority !== todo.priority) {
      patch.priority = change.priority;
      details.push(`${f.priority(todo.priority)} → ${f.priority(change.priority)}`);
    }
    if (change.title && change.title !== todo.text) {
      patch.text = change.title;
      details.push(`${CHANGE_COPY.RENAMED} "${change.title}"`);
    }
    if (change.listId && change.listId !== todo.listId) {
      patch.listId = listOf(change.listId).id;
      details.push(`${CHANGE_COPY.MOVED_TO} ${listOf(change.listId).name}`);
    }
    if (!details.length) throw new ChangeError(`Nothing would change for "${todo.text}".`);
    const moves = change.start !== undefined || change.unschedule === true;
    return {
      change: { action: ChangeAction.UPDATE_TASK, todo, patch },
      kind: moves ? DiffKind.MOVE : DiffKind.CHANGE,
      label: todo.text,
      detail: details.join(" · "),
      undoable: true,
      span,
      target: todo.id,
    };
  };

  const completeTask = (
    change: Extract<ChangeArgs, { action: ChangeAction.COMPLETE_TASK }>,
  ): Resolved => {
    const todo = todoOf(change.taskId);
    if (todo.completed === change.done) {
      throw new ChangeError(`"${todo.text}" is already ${change.done ? "done" : "open"}.`);
    }
    return {
      change: { action: ChangeAction.COMPLETE_TASK, todo, done: change.done },
      kind: DiffKind.CHANGE,
      label: todo.text,
      detail: change.done ? CHANGE_COPY.MARK_DONE : CHANGE_COPY.MARK_OPEN,
      undoable: true,
      span: null,
      target: todo.id,
    };
  };

  const deleteTask = (
    change: Extract<ChangeArgs, { action: ChangeAction.DELETE_TASK }>,
  ): Resolved => {
    const todo = todoOf(change.taskId);
    return {
      change: { action: ChangeAction.DELETE_TASK, todo },
      kind: DiffKind.REMOVE,
      label: todo.text,
      detail: CHANGE_COPY.DELETE_TASK,
      undoable: true,
      span: null,
      target: todo.id,
    };
  };

  const createEvent = (
    change: Extract<ChangeArgs, { action: ChangeAction.CREATE_EVENT }>,
  ): Resolved => {
    const fallback =
      context.calendars.find((calendar) => calendar.isDefault) ?? context.calendars[0];
    if (!fallback) {
      throw new ChangeError(
        "No writable calendar is connected. Tell the user to connect Google Calendar in Settings.",
      );
    }
    const calendar = change.calendarId
      ? context.calendars.find((item) => item.id === change.calendarId)
      : fallback;
    if (!calendar) throw new ChangeError(`No writable calendar with id ${change.calendarId}.`);

    let times: NewEvent["times"];
    let span: Span | null = null;
    let when: string;
    if (change.start && change.end) {
      span = ordered(change.start, change.end);
      times = {
        startsAt: span.start,
        endsAt: span.end,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      };
      when = f.span(span.start, span.end);
    } else if (change.day) {
      const last = change.lastDay ?? change.day;
      if (last < change.day) throw new ChangeError("lastDay is before day.");
      times = { startDate: toDay(change.day), endDate: toDay(addDays(last, 1)) };
      when = `${f.day(change.day)} · ${CHANGE_COPY.ALL_DAY}`;
    } else {
      throw new ChangeError("An event needs start and end, or day for an all-day event.");
    }
    return {
      change: {
        action: ChangeAction.CREATE_EVENT,
        input: {
          calendarId: change.calendarId ? calendar.id : undefined,
          title: change.title,
          location: change.location,
          description: change.description,
          times,
        },
      },
      kind: DiffKind.ADD,
      label: change.title,
      detail: `${when} · ${calendar.name}`,
      undoable: true,
      span,
      target: null,
    };
  };

  const moveEvent = (
    change: Extract<ChangeArgs, { action: ChangeAction.MOVE_EVENT }>,
  ): Resolved => {
    const event = editable(eventOf(change.eventId));
    if (!isTimed(event)) throw new ChangeError(`"${event.title}" is an all-day event.`);
    const span = ordered(change.start, change.end);
    return {
      change: { action: ChangeAction.MOVE_EVENT, event, startsAt: span.start, endsAt: span.end },
      kind: DiffKind.MOVE,
      label: event.title,
      detail: `${f.span(event.startsAt, event.endsAt)} → ${f.span(span.start, span.end)}`,
      undoable: true,
      span,
      target: event.id,
    };
  };

  const deleteEvent = (
    change: Extract<ChangeArgs, { action: ChangeAction.DELETE_EVENT }>,
  ): Resolved => {
    const event = editable(eventOf(change.eventId));
    const notice = event.attendees.length ? ` · ${CHANGE_COPY.GUESTS_NOTIFIED}` : "";
    return {
      change: { action: ChangeAction.DELETE_EVENT, event },
      kind: DiffKind.REMOVE,
      label: event.title,
      detail: `${CHANGE_COPY.DELETE_EVENT}${notice}`,
      undoable: false,
      span: null,
      target: event.id,
    };
  };

  const rsvpEvent = (
    change: Extract<ChangeArgs, { action: ChangeAction.RSVP_EVENT }>,
  ): Resolved => {
    const event = eventOf(change.eventId);
    if (!event.canRespond) throw new ChangeError(`The user can't reply to "${event.title}".`);
    const response = RSVP_RESPONSE[change.response];
    const current = event.responseStatus ?? CalendarResponseStatus.NEEDS_ACTION;
    if (current === response)
      throw new ChangeError(`The reply to "${event.title}" is already that.`);
    const previous = REPLIES.find((reply) => reply === current) ?? null;
    return {
      change: { action: ChangeAction.RSVP_EVENT, event, response, previous },
      kind: DiffKind.CHANGE,
      label: event.title,
      detail: `${CHANGE_COPY.RSVP}: ${RSVP_LABELS[current]} → ${RSVP_LABELS[response]}`,
      undoable: previous !== null,
      span: null,
      target: event.id,
    };
  };

  return (change: ChangeArgs): Resolved => {
    switch (change.action) {
      case ChangeAction.CREATE_TASK:
        return createTask(change);
      case ChangeAction.UPDATE_TASK:
        return updateTask(change);
      case ChangeAction.COMPLETE_TASK:
        return completeTask(change);
      case ChangeAction.DELETE_TASK:
        return deleteTask(change);
      case ChangeAction.CREATE_EVENT:
        return createEvent(change);
      case ChangeAction.MOVE_EVENT:
        return moveEvent(change);
      case ChangeAction.DELETE_EVENT:
        return deleteEvent(change);
      case ChangeAction.RSVP_EVENT:
        return rsvpEvent(change);
    }
  };
}

const overlaps = (a: Span, b: Span) => a.start < b.end && b.start < a.end;

function busySpans(context: ProposalContext, touched: Set<string>) {
  const events = context.busyEvents
    .filter(isTimed)
    .filter((event) => event.isBusy && !touched.has(event.id))
    .map((event) => ({ title: event.title, start: event.startsAt, end: event.endsAt }));
  const todos = context.todos
    .filter(isScheduled)
    .filter((todo) => !todo.completed && !touched.has(todo.id))
    .map((todo) => ({
      title: todo.text,
      start: todo.scheduledAt,
      end: addMinutes(todo.scheduledAt, durationOf(todo)),
    }));
  return [...events, ...todos];
}

export function buildProposal(
  parsed: ParsedProposal,
  context: ProposalContext,
): { ok: true; proposal: Proposal } | { ok: false; errors: string[] } {
  const resolve = resolver(context, formatter(context.now, context.clock));
  const errors: string[] = [];
  const resolved: Resolved[] = [];
  const targets = new Set<string>();

  parsed.changes.forEach((change, index) => {
    try {
      const row = resolve(change);
      if (row.target && targets.has(row.target)) {
        throw new ChangeError("Each task or event can only appear in one change.");
      }
      if (row.target) targets.add(row.target);
      resolved.push(row);
    } catch (error) {
      if (!(error instanceof ChangeError)) throw error;
      errors.push(`changes[${index}]: ${error.message}`);
    }
  });
  if (errors.length) return { ok: false, errors };

  const busy = busySpans(context, targets);
  const rows: ProposalRow[] = resolved.map(({ span, target: _target, ...row }) => ({
    ...row,
    id: crypto.randomUUID(),
    clash: span ? (busy.find((item) => overlaps(span, item))?.title ?? null) : null,
  }));

  return {
    ok: true,
    proposal: {
      id: crypto.randomUUID(),
      summary: parsed.summary,
      rows,
      selected: rows.map((row) => row.id),
      status: ProposalStatus.PENDING,
      results: {},
      undo: [],
      undoFailed: 0,
    },
  };
}
