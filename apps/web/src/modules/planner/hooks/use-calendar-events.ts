import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { addDays, startOfDay } from "date-fns";

import { orpc } from "@/shared/lib/orpc";

import { toDayKey } from "../lib/dates";
import type { CalendarEvent } from "../types";

const NO_EVENTS: CalendarEvent[] = [];

export function useCalendarEvents(days: Date[]) {
  const first = days[0];
  const last = days.at(-1);
  const after = last ? addDays(startOfDay(last), 1) : undefined;

  const query = useQuery(
    orpc.calendar.getEvents.queryOptions({
      input: {
        from: first ? startOfDay(first) : new Date(0),
        to: after ?? new Date(0),
        fromDay: first ? toDayKey(first) : "",
        toDay: after ? toDayKey(after) : "",
      },
      enabled: Boolean(first && after),
      placeholderData: keepPreviousData,
    }),
  );

  return query.data ?? NO_EVENTS;
}
