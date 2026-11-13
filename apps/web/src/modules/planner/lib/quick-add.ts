import * as chrono from "chrono-node";

import type { ClockFormat } from "@/constants/preference";
import type { TodoPriority } from "@/constants/todo";

import {
  DURATION_UNIT_MINUTES,
  PRIORITY_LABEL_PREFIX,
  QUICK_ADD_PATTERNS,
  QuickAddTokenKind,
} from "../constants";
import type { List } from "../types";
import { formatDuration, formatRelativeDay, formatSchedule, toDayKey } from "./dates";

const CHRONO_OPTIONS = { forwardDate: true } as const;

const HOUR_COMPONENT = "hour";

export type QuickAddToken = {
  kind: QuickAddTokenKind;
  start: number;
  end: number;
  label: string;
};

export type ParsedQuickAdd = {
  title: string;
  dueOn?: string;
  scheduledAt?: Date;
  duration?: number;
  priority?: TodoPriority;
  listId?: string;
  tokens: QuickAddToken[];
};

const blank = (text: string, start: number, end: number) =>
  text.slice(0, start) + " ".repeat(end - start) + text.slice(end);

const durationMinutes = (amount: string, unit: string) =>
  Math.round(
    Number(amount) *
      (QUICK_ADD_PATTERNS.HOUR_UNIT.test(unit)
        ? DURATION_UNIT_MINUTES.HOUR
        : DURATION_UNIT_MINUTES.MINUTE),
  );

const squash = (name: string) =>
  name.toLowerCase().replace(QUICK_ADD_PATTERNS.LIST_NAME_SPACES, "");

const findList = (tag: string, lists: List[]) =>
  lists.find((list) => squash(list.name).startsWith(squash(tag)));

function stripTokens(text: string, tokens: QuickAddToken[]) {
  let title = "";
  let at = 0;
  for (const token of tokens.toSorted((a, b) => a.start - b.start)) {
    title += text.slice(at, token.start).replace(QUICK_ADD_PATTERNS.FILLER, "");
    title += " ";
    at = token.end;
  }
  title += text.slice(at);
  return title.replace(QUICK_ADD_PATTERNS.WHITESPACE, " ").trim();
}

export function parseQuickAdd(
  text: string,
  now: Date,
  lists: List[],
  clock: ClockFormat,
): ParsedQuickAdd {
  const tokens: QuickAddToken[] = [];
  const parsed: Omit<ParsedQuickAdd, "title" | "tokens"> = {};
  let masked = text;

  for (const match of text.matchAll(QUICK_ADD_PATTERNS.LIST)) {
    const list = match[1] ? findList(match[1], lists) : undefined;
    if (!list) continue;
    const start = match.index;
    const end = start + match[0].length;
    parsed.listId = list.id;
    tokens.push({ kind: QuickAddTokenKind.LIST, start, end, label: list.name });
    masked = blank(masked, start, end);
    break;
  }

  const duration = [...text.matchAll(QUICK_ADD_PATTERNS.DURATION)][0];
  if (duration?.[1] && duration[2]) {
    const start = duration.index;
    const end = start + duration[0].length;
    parsed.duration = durationMinutes(duration[1], duration[2]);
    tokens.push({
      kind: QuickAddTokenKind.DURATION,
      start,
      end,
      label: formatDuration(parsed.duration),
    });
    masked = blank(masked, start, end);
  }

  const priority = [...text.matchAll(QUICK_ADD_PATTERNS.PRIORITY)][0];
  if (priority?.[1]) {
    const start = priority.index;
    const end = start + priority[0].length;
    parsed.priority = Number(priority[1]);
    tokens.push({
      kind: QuickAddTokenKind.PRIORITY,
      start,
      end,
      label: `${PRIORITY_LABEL_PREFIX}${parsed.priority}`,
    });
    masked = blank(masked, start, end);
  }

  const [date] = chrono.parse(masked, now, CHRONO_OPTIONS);
  if (date) {
    const at = date.start.date();
    const hasTime = date.start.isCertain(HOUR_COMPONENT);
    if (hasTime) parsed.scheduledAt = at;
    else parsed.dueOn = toDayKey(at);
    tokens.push({
      kind: QuickAddTokenKind.DATE,
      start: date.index,
      end: date.index + date.text.length,
      label: hasTime ? formatSchedule(at, now, clock) : formatRelativeDay(at, now),
    });
  }

  const title = stripTokens(text, tokens);
  if (!title) return { title: text.trim(), tokens: [] };
  return { title, ...parsed, tokens };
}
