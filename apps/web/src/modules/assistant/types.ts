import type { client } from "@/shared/lib/orpc";

import type { AssistantTool, ChatRole } from "./constants";

export type Todo = Awaited<ReturnType<typeof client.todo.getAll>>[number];

export type List = Awaited<ReturnType<typeof client.list.getAll>>[number];

export type CalendarEvent = Awaited<ReturnType<typeof client.calendar.getEvents>>[number];

export type AssistantData = {
  now: () => Date;
  dayStartHour: () => number;
  todos: () => Promise<Todo[]>;
  lists: () => Promise<List[]>;
  events: (from: Date, to: Date) => Promise<CalendarEvent[]>;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  steps: AssistantTool[];
};
