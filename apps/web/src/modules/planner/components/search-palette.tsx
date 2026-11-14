import { ChipSwatch } from "@zaped/ui/components/chip";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@zaped/ui/components/command";
import { Kbd } from "@zaped/ui/components/kbd";
import { cn } from "@zaped/ui/lib/utils";
import { useMemo, useState } from "react";

import type { ClockFormat } from "@/constants/preference";
import { usePreferences } from "@/shared/hooks/use-preferences";

import { ACTION_OPTIONS, SEARCH_COPY, SHORTCUTS, type Shortcut } from "../constants";
import { colorOf } from "../lib/colors";
import { formatDuration, formatRelativeDay, formatSchedule, fromDayKey } from "../lib/dates";
import { usePlannerLists } from "../lists-context";
import type { List, Todo } from "../types";

const PREFIX_MATCH_SCORE = 2;

const MATCH_SCORE = 1;

function matchKeywords(_value: string, search: string, keywords?: string[]) {
  const query = search.trim().toLowerCase();
  if (!query) return MATCH_SCORE;
  const words = (keywords ?? []).map((keyword) => keyword.toLowerCase());
  if (words.some((word) => word.startsWith(query))) return PREFIX_MATCH_SCORE;
  return words.some((word) => word.includes(query)) ? MATCH_SCORE : 0;
}

function whenOf(todo: Todo, today: Date, clock: ClockFormat) {
  if (todo.scheduledAt) return formatSchedule(todo.scheduledAt, today, clock);
  if (todo.dueOn) return formatRelativeDay(fromDayKey(todo.dueOn), today);
  if (todo.duration) return `~${formatDuration(todo.duration)}`;
  return null;
}

export function SearchPalette({
  open,
  onOpenChange,
  todos,
  today,
  onRevealTask,
  onOpenList,
  onAction,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  todos: Todo[];
  today: Date;
  onRevealTask: (todo: Todo) => void;
  onOpenList: (list: List) => void;
  onAction: (shortcut: Shortcut) => void;
}) {
  const { lists, listsById } = usePlannerLists();
  const { clockFormat } = usePreferences().preferences;
  const [query, setQuery] = useState("");
  const sorted = useMemo(
    () => [...todos].sort((a, b) => Number(a.completed) - Number(b.completed)),
    [todos],
  );

  const changeOpen = (next: boolean) => {
    if (!next) setQuery("");
    onOpenChange(next);
  };

  const choose = (run: () => void) => {
    changeOpen(false);
    run();
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={changeOpen}
      title={SEARCH_COPY.TITLE}
      description={SEARCH_COPY.DESCRIPTION}
    >
      <Command loop filter={matchKeywords}>
        <CommandInput
          placeholder={SEARCH_COPY.PLACEHOLDER}
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>{SEARCH_COPY.EMPTY}</CommandEmpty>
          {query.trim() && (
            <CommandGroup heading={SEARCH_COPY.TASKS}>
              {sorted.map((todo) => (
                <CommandItem
                  key={todo.id}
                  value={todo.id}
                  keywords={[todo.text, listsById.get(todo.listId)?.name ?? ""]}
                  onSelect={() => choose(() => onRevealTask(todo))}
                >
                  <ChipSwatch style={{ background: colorOf(todo, listsById) }} />
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate",
                      todo.completed && "text-subtle-foreground line-through",
                    )}
                  >
                    {todo.text}
                  </span>
                  <CommandShortcut>
                    {whenOf(todo, today, clockFormat) ?? SEARCH_COPY.NO_DATE}
                  </CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          <CommandGroup heading={SEARCH_COPY.LISTS}>
            {lists.map((list) => (
              <CommandItem
                key={list.id}
                value={`list-${list.id}`}
                keywords={[list.name]}
                onSelect={() => choose(() => onOpenList(list))}
              >
                <ChipSwatch style={{ background: list.color }} />
                {list.name}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading={SEARCH_COPY.ACTIONS}>
            {ACTION_OPTIONS.map(({ value, label, icon: Icon }) => (
              <CommandItem
                key={value}
                value={value}
                keywords={[label]}
                onSelect={() => choose(() => onAction(value))}
              >
                <Icon />
                {label}
                <CommandShortcut>
                  <Kbd>{SHORTCUTS[value].LABEL}</Kbd>
                </CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
        <CommandFooter>
          <span className="flex items-center gap-1.5">
            <Kbd>↑↓</Kbd>
            {SEARCH_COPY.MOVE}
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>↵</Kbd>
            {SEARCH_COPY.OPEN}
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>esc</Kbd>
            {SEARCH_COPY.CLOSE}
          </span>
        </CommandFooter>
      </Command>
    </CommandDialog>
  );
}
