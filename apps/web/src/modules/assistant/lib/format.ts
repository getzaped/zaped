import { addDays, format, isSameDay } from "date-fns";

import { ClockFormat } from "@/constants/preference";

import { AGENDA_FORMAT, CHANGE_COPY, CLOCK_PATTERNS, PRIORITY_NAMES } from "../constants";
import { parseDay } from "./agenda";

const CLOCK: Record<ClockFormat, string> = {
  [ClockFormat.H24]: CLOCK_PATTERNS.H24,
  [ClockFormat.H12]: CLOCK_PATTERNS.H12,
};

export type Formatter = {
  day: (date: Date) => string;
  dayKey: (key: string) => string;
  span: (start: Date, end?: Date) => string;
  priority: (priority: number | null) => string;
};

export function formatter(now: Date, clock: ClockFormat): Formatter {
  const day = (date: Date) => {
    if (isSameDay(date, now)) return CHANGE_COPY.TODAY;
    if (isSameDay(date, addDays(now, 1))) return CHANGE_COPY.TOMORROW;
    return format(date, AGENDA_FORMAT.CARD_DAY);
  };
  const time = (date: Date) => format(date, CLOCK[clock]);
  return {
    day,
    dayKey: (key) => {
      const date = parseDay(key);
      return date ? day(date) : key;
    },
    span: (start, end) => `${day(start)} ${time(start)}${end ? `–${time(end)}` : ""}`,
    priority: (priority) =>
      priority ? (PRIORITY_NAMES[priority]?.split(" ")[0] ?? `P${priority}`) : "—",
  };
}
