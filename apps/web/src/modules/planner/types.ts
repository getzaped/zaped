import type { client } from "@/shared/lib/orpc";

import type { TaskTab } from "./constants";

type TodoClient = typeof client.todo;

type ListClient = typeof client.list;

type CalendarClient = typeof client.calendar;

export type Todo = Awaited<ReturnType<TodoClient["getAll"]>>[number];

export type ScheduledTodo = Todo & { scheduledAt: Date };

export type NewTodo = Parameters<TodoClient["create"]>[0];

export type TodoPatch = Omit<Parameters<TodoClient["update"]>[0], "id">;

export type TodoActions = {
  create: (todo: NewTodo) => ReturnType<TodoClient["create"]>;
  update: (todo: Todo, patch: TodoPatch) => void;
  toggle: (todo: Todo) => void;
  remove: (todo: Todo) => void;
};

export type List = Awaited<ReturnType<ListClient["getAll"]>>[number];

export type NewList = Parameters<ListClient["create"]>[0];

export type ListPatch = Omit<Parameters<ListClient["update"]>[0], "id">;

export type ListActions = {
  create: (list: NewList) => ReturnType<ListClient["create"]>;
  update: (list: List, patch: ListPatch) => Promise<unknown>;
  remove: (list: List) => Promise<unknown>;
};

export type CalendarEvent = Awaited<ReturnType<CalendarClient["getEvents"]>>[number];

export type TimedCalendarEvent = CalendarEvent & { startsAt: Date; endsAt: Date };

export type AllDayCalendarEvent = CalendarEvent & { startDate: string; endDate: string };

export const isTimedEvent = (event: CalendarEvent): event is TimedCalendarEvent =>
  !event.isAllDay && event.startsAt !== null && event.endsAt !== null;

export const isAllDayEvent = (event: CalendarEvent): event is AllDayCalendarEvent =>
  event.isAllDay && event.startDate !== null && event.endDate !== null;

export type TaskView = { tab: TaskTab; listId?: string };

export const isScheduled = (todo: Todo): todo is ScheduledTodo => todo.scheduledAt !== null;
