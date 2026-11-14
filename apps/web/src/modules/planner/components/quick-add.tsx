import {
  RiAddLine,
  RiCalendarLine,
  RiFlag2Fill,
  RiSunLine,
  RiTimeLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import { ChipSwatch, ChipToken } from "@zaped/ui/components/chip";
import { ComposerPreview } from "@zaped/ui/components/composer";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@zaped/ui/components/input-group";
import { Kbd } from "@zaped/ui/components/kbd";
import { Spinner } from "@zaped/ui/components/spinner";
import { useMemo, useState, type FormEvent, type RefObject } from "react";

import { usePreferences } from "@/shared/hooks/use-preferences";

import {
  PRIORITY_TONE,
  QUICK_ADD_COPY,
  QuickAddTokenKind,
  SHORTCUTS,
  Shortcut,
  TASK_PANE_COPY,
  TaskTab,
} from "../constants";
import { toDayKey } from "../lib/dates";
import { listIdOfView } from "../lib/group";
import { parseQuickAdd, type ParsedQuickAdd } from "../lib/quick-add";
import { usePlannerLists } from "../lists-context";
import type { List, TaskView, TodoActions } from "../types";

const ESCAPE_KEY = "Escape";

const TOKEN_ICONS: Record<
  Exclude<QuickAddTokenKind, QuickAddTokenKind.LIST>,
  RemixiconComponentType
> = {
  [QuickAddTokenKind.DATE]: RiCalendarLine,
  [QuickAddTokenKind.DURATION]: RiTimeLine,
  [QuickAddTokenKind.PRIORITY]: RiFlag2Fill,
};

const hasDate = (parsed: ParsedQuickAdd) => Boolean(parsed.dueOn || parsed.scheduledAt);

function Preview({
  view,
  parsed,
  destination,
}: {
  view: TaskView;
  parsed: ParsedQuickAdd;
  destination: List | undefined;
}) {
  if (!parsed.title) return null;
  const dueToday = view.tab === TaskTab.TODAY && !hasDate(parsed);

  return (
    <ComposerPreview className="px-1 pt-2">
      <span>{QUICK_ADD_COPY.ADDS_TO}</span>
      {destination && (
        <ChipToken>
          <ChipSwatch style={{ background: destination.color }} />
          {destination.name}
        </ChipToken>
      )}
      {dueToday && (
        <ChipToken>
          <RiSunLine />
          {QUICK_ADD_COPY.TODAY}
        </ChipToken>
      )}
      {parsed.tokens
        .filter((token) => token.kind !== QuickAddTokenKind.LIST)
        .toSorted((a, b) => a.start - b.start)
        .map((token) => {
          const Icon = TOKEN_ICONS[token.kind as keyof typeof TOKEN_ICONS];
          const tone =
            token.kind === QuickAddTokenKind.PRIORITY && parsed.priority
              ? PRIORITY_TONE[parsed.priority]
              : undefined;
          return (
            <ChipToken key={token.kind}>
              <Icon className={tone} />
              {token.label}
            </ChipToken>
          );
        })}
    </ComposerPreview>
  );
}

export function QuickAdd({
  view,
  today,
  isCreating,
  actions,
  inputRef,
}: {
  view: TaskView;
  today: Date;
  isCreating: boolean;
  actions: TodoActions;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  const { lists, listsById, inbox } = usePlannerLists();
  const { clockFormat, blockMinutes } = usePreferences().preferences;
  const [text, setText] = useState("");
  const parsed = useMemo(
    () => parseQuickAdd(text, today, lists, clockFormat),
    [text, today, lists, clockFormat],
  );
  const listId = parsed.listId ?? listIdOfView(view, inbox) ?? inbox?.id;
  const destination = listId ? listsById.get(listId) : undefined;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!parsed.title) return;
    const { title, dueOn, scheduledAt, duration, priority } = parsed;
    const dueToday = view.tab === TaskTab.TODAY && !dueOn && !scheduledAt;
    await actions.create({
      text: title,
      listId,
      dueOn: dueToday ? toDayKey(today) : dueOn,
      scheduledAt,
      duration: duration ?? (scheduledAt ? blockMinutes : undefined),
      priority,
    });
    setText("");
  };

  return (
    <form onSubmit={submit} className="shrink-0 px-3 pt-3">
      <InputGroup size="sm">
        <InputGroupAddon>{isCreating ? <Spinner /> : <RiAddLine />}</InputGroupAddon>
        <InputGroupInput
          ref={inputRef}
          onKeyDown={(event) => {
            if (event.key === ESCAPE_KEY) event.currentTarget.blur();
          }}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={TASK_PANE_COPY.QUICK_ADD_PLACEHOLDER}
          aria-label={TASK_PANE_COPY.QUICK_ADD_LABEL}
        />
        <InputGroupAddon align="inline-end">
          <Kbd>{SHORTCUTS[Shortcut.NEW_TASK].LABEL}</Kbd>
        </InputGroupAddon>
      </InputGroup>
      <Preview view={view} parsed={parsed} destination={destination} />
    </form>
  );
}
