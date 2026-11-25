import { Schema, type FunctionDeclaration } from "firebase/ai";
import { addDays } from "date-fns";
import type { z } from "zod";

import { AGENDA_LIMITS, AssistantTool } from "../constants";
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

const DAY_DESCRIPTION = "A local date as YYYY-MM-DD.";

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

export async function runTool(name: string, args: unknown, data: AssistantData) {
  if (!isTool(name)) return { tool: null, result: { error: `Unknown tool ${name}` } };
  const run = {
    [AssistantTool.GET_AGENDA]: () => getAgenda(args, data),
    [AssistantTool.GET_OPEN_TASKS]: () => getOpenTasks(args, data),
    [AssistantTool.GET_LISTS]: () => getLists(data),
    [AssistantTool.FIND_FREE_TIME]: () => findFreeTime(args, data),
  }[name];
  return { tool: name, result: await run() };
}
