import {
  RiAddLine,
  RiCalendarLine,
  RiFlag2Fill,
  RiInbox2Line,
  RiSunLine,
  RiTimeLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import { ChipToken } from "@zaped/ui/components/chip";
import { ComposerPreview } from "@zaped/ui/components/composer";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@zaped/ui/components/input-group";
import { Kbd } from "@zaped/ui/components/kbd";
import { Spinner } from "@zaped/ui/components/spinner";
import { useMemo, useState, type FormEvent, type RefObject } from "react";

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
import { parseQuickAdd, type ParsedQuickAdd } from "../lib/quick-add";
import type { TodoActions } from "../types";

const ESCAPE_KEY = "Escape";

const TOKEN_ICONS: Record<QuickAddTokenKind, RemixiconComponentType> = {
  [QuickAddTokenKind.DATE]: RiCalendarLine,
  [QuickAddTokenKind.DURATION]: RiTimeLine,
  [QuickAddTokenKind.PRIORITY]: RiFlag2Fill,
};

const hasDate = (parsed: ParsedQuickAdd) => Boolean(parsed.dueOn || parsed.scheduledAt);

function Destination({ tab, parsed }: { tab: TaskTab; parsed: ParsedQuickAdd }) {
  if (hasDate(parsed)) return null;
  const today = tab === TaskTab.TODAY;
  const Icon = today ? RiSunLine : RiInbox2Line;
  return (
    <ChipToken>
      <Icon />
      {today ? QUICK_ADD_COPY.TODAY : QUICK_ADD_COPY.INBOX}
    </ChipToken>
  );
}

function Preview({ tab, parsed }: { tab: TaskTab; parsed: ParsedQuickAdd }) {
  if (!parsed.title) return null;
  return (
    <ComposerPreview className="px-1 pt-2">
      <span>{QUICK_ADD_COPY.ADDS_TO}</span>
      <Destination tab={tab} parsed={parsed} />
      {parsed.tokens
        .toSorted((a, b) => a.start - b.start)
        .map((token) => {
          const Icon = TOKEN_ICONS[token.kind];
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
  tab,
  today,
  isCreating,
  actions,
  inputRef,
}: {
  tab: TaskTab;
  today: Date;
  isCreating: boolean;
  actions: TodoActions;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  const [text, setText] = useState("");
  const parsed = useMemo(() => parseQuickAdd(text, today), [text, today]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!parsed.title) return;
    const { title, dueOn, scheduledAt, duration, priority } = parsed;
    await actions.create({
      text: title,
      dueOn: dueOn ?? (!scheduledAt && tab === TaskTab.TODAY ? toDayKey(today) : undefined),
      scheduledAt,
      duration,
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
      <Preview tab={tab} parsed={parsed} />
    </form>
  );
}
