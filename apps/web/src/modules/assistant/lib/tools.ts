import { Schema, type FunctionDeclaration } from "firebase/ai";
import { addDays } from "date-fns";
import type { z } from "zod";

import { AGENDA_LIMITS, AssistantTool, ChangeAction, RsvpChoice } from "../constants";
import type { AssistantData } from "../types";
import {
  agendaArgs,
  describeEvent,
  describeTask,
  freeTime,
  freeTimeArgs,
  listNamesOf,
  openTasks,
  openTasksArgs,
  tasksBetween,
} from "./agenda";
import { buildProposal, parseProposal, timedDays } from "./changes";

const DAY_DESCRIPTION = "A local date as YYYY-MM-DD.";

const TIME_DESCRIPTION = "A local time as YYYY-MM-DD HH:mm.";

const CHANGE_ACTION_HELP = [
  "create_task: title, optional start, minutes, dueDay, priority, listId.",
  "update_task: taskId plus what changes (start, minutes, unschedule, dueDay, clearDueDay, priority, title, listId).",
  "complete_task: taskId, done.",
  "delete_task: taskId.",
  "create_event: title with start and end, or day and optional lastDay for all day; optional calendarId, location, description.",
  "move_event: eventId, start, end. Only events marked editable.",
  "delete_event: eventId. Only events marked editable.",
  "rsvp_event: eventId, response. Only events marked canReply.",
].join(" ");

const CHANGE_FIELDS = [
  "taskId",
  "eventId",
  "title",
  "start",
  "end",
  "minutes",
  "dueDay",
  "clearDueDay",
  "unschedule",
  "priority",
  "listId",
  "done",
  "day",
  "lastDay",
  "calendarId",
  "location",
  "description",
  "response",
];

export const TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: AssistantTool.GET_AGENDA,
    description: `Calendar events and tasks scheduled or due between two local dates, both inclusive, at most ${AGENDA_LIMITS.MAX_DAYS} days. Use it for questions about a day or week.`,
    parameters: Schema.object({
      properties: {
        fromDay: Schema.string({ description: DAY_DESCRIPTION }),
        toDay: Schema.string({ description: DAY_DESCRIPTION }),
      },
    }),
  },
  {
    name: AssistantTool.GET_OPEN_TASKS,
    description:
      "Unfinished tasks that have no scheduled time, with their due date, priority and list. Use it to decide what to work on.",
    parameters: Schema.object({
      properties: {
        listId: Schema.string({ description: "Only tasks in this list, from get_lists." }),
      },
      optionalProperties: ["listId"],
    }),
  },
  {
    name: AssistantTool.GET_LISTS,
    description: "The user's task lists with their ids and names.",
  },
  {
    name: AssistantTool.FIND_FREE_TIME,
    description:
      "Free time on one local date between the user's day start and 22:00, around busy events and scheduled tasks.",
    parameters: Schema.object({
      properties: {
        day: Schema.string({ description: DAY_DESCRIPTION }),
        minMinutes: Schema.integer({ description: "Only gaps at least this long, in minutes." }),
      },
      optionalProperties: ["minMinutes"],
    }),
  },
  {
    name: AssistantTool.GET_CALENDARS,
    description:
      "The Google calendars the user can add events to, with the default one marked. Empty means no calendar is connected.",
  },
  {
    name: AssistantTool.PROPOSE_CHANGES,
    description:
      "Suggest changes to tasks or calendar events. Nothing changes yet: the user sees a card and applies the changes they want. Put every change for one request in a single call. Use ids returned by the other tools.",
    parameters: Schema.object({
      properties: {
        summary: Schema.string({
          description: "A short title for the card, like 'Plan Thursday'.",
        }),
        changes: Schema.array({
          items: Schema.object({
            properties: {
              action: Schema.enumString({
                enum: Object.values(ChangeAction),
                description: CHANGE_ACTION_HELP,
              }),
              taskId: Schema.string({
                description: "For update_task, complete_task, delete_task.",
              }),
              eventId: Schema.string({ description: "For move_event, delete_event, rsvp_event." }),
              title: Schema.string({
                description: "New title, or the title of a new task or event.",
              }),
              start: Schema.string({ description: TIME_DESCRIPTION }),
              end: Schema.string({ description: `${TIME_DESCRIPTION} Events only.` }),
              minutes: Schema.integer({ description: "Task length in minutes." }),
              dueDay: Schema.string({ description: `Task due date. ${DAY_DESCRIPTION}` }),
              clearDueDay: Schema.boolean({ description: "update_task: remove the due date." }),
              unschedule: Schema.boolean({
                description: "update_task: remove the scheduled time.",
              }),
              priority: Schema.integer({ description: "1 high, 2 medium, 3 low." }),
              listId: Schema.string({ description: "A list id from get_lists." }),
              done: Schema.boolean({
                description: "complete_task: true to finish, false to reopen.",
              }),
              day: Schema.string({ description: `All-day event first day. ${DAY_DESCRIPTION}` }),
              lastDay: Schema.string({ description: `All-day event last day. ${DAY_DESCRIPTION}` }),
              calendarId: Schema.string({ description: "A calendar id from get_calendars." }),
              location: Schema.string(),
              description: Schema.string(),
              response: Schema.enumString({ enum: Object.values(RsvpChoice) }),
            },
            optionalProperties: CHANGE_FIELDS,
          }),
        }),
      },
    }),
  },
];

const isTool = (name: string): name is AssistantTool =>
  Object.values<string>(AssistantTool).includes(name);

const problem = (error: z.ZodError) => ({
  error: error.issues.map((issue) => issue.message).join("; "),
});

async function getAgenda(args: unknown, data: AssistantData) {
  const parsed = agendaArgs.safeParse(args);
  if (!parsed.success) return problem(parsed.error);
  const from = parsed.data.fromDay;
  const to = addDays(parsed.data.toDay, 1);
  const [events, todos, lists] = await Promise.all([
    data.events(from, to),
    data.todos(),
    data.lists(),
  ]);
  const names = listNamesOf(lists);
  for (const event of events) data.seenEvents.set(event.id, event);
  return {
    events: events.map(describeEvent),
    tasks: tasksBetween(todos, from, to).map((todo) => describeTask(todo, names)),
  };
}

async function getOpenTasks(args: unknown, data: AssistantData) {
  const parsed = openTasksArgs.safeParse(args ?? {});
  if (!parsed.success) return problem(parsed.error);
  const [todos, lists] = await Promise.all([data.todos(), data.lists()]);
  const names = listNamesOf(lists);
  return { tasks: openTasks(todos, parsed.data.listId).map((todo) => describeTask(todo, names)) };
}

async function getLists(data: AssistantData) {
  const lists = await data.lists();
  return { lists: lists.map((list) => ({ id: list.id, name: list.name, inbox: list.isInbox })) };
}

async function findFreeTime(args: unknown, data: AssistantData) {
  const parsed = freeTimeArgs.safeParse(args);
  if (!parsed.success) return problem(parsed.error);
  const { day, minMinutes } = parsed.data;
  const [events, todos] = await Promise.all([data.events(day, addDays(day, 1)), data.todos()]);
  return {
    free: freeTime({
      day,
      minMinutes,
      now: data.now(),
      dayStartHour: data.dayStartHour(),
      events,
      todos,
    }),
  };
}

async function getCalendars(data: AssistantData) {
  return { calendars: await data.calendars() };
}

async function proposeChanges(args: unknown, data: AssistantData) {
  const parsed = parseProposal(args);
  if (!parsed.ok) return { error: parsed.errors.join("\n") };
  const days = timedDays(parsed.parsed);
  const [todos, lists, calendars, busyEvents] = await Promise.all([
    data.todos(),
    data.lists(),
    data.calendars(),
    days ? data.events(days.from, days.to).catch(() => []) : Promise.resolve([]),
  ]);
  const built = buildProposal(parsed.parsed, {
    now: data.now(),
    clock: data.clock(),
    todos,
    lists,
    calendars,
    seenEvents: data.seenEvents,
    busyEvents,
  });
  if (!built.ok) return { error: built.errors.join("\n") };
  data.propose(built.proposal);
  return {
    status: "shown to the user as a card; nothing has changed until they apply it",
    changes: built.proposal.rows.map((row) => ({
      change: `${row.label}: ${row.detail}`,
      ...(row.clash ? { clashesWith: row.clash } : {}),
    })),
  };
}

const RUNNERS: Record<AssistantTool, (args: unknown, data: AssistantData) => Promise<object>> = {
  [AssistantTool.GET_AGENDA]: getAgenda,
  [AssistantTool.GET_OPEN_TASKS]: getOpenTasks,
  [AssistantTool.GET_LISTS]: (_args, data) => getLists(data),
  [AssistantTool.FIND_FREE_TIME]: findFreeTime,
  [AssistantTool.GET_CALENDARS]: (_args, data) => getCalendars(data),
  [AssistantTool.PROPOSE_CHANGES]: proposeChanges,
};

export async function runTool(name: string, args: unknown, data: AssistantData) {
  if (!isTool(name)) return { tool: null, result: { error: `Unknown tool ${name}` } };
  return { tool: name, result: await RUNNERS[name](args, data) };
}
