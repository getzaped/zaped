import { RiAddLine, RiArrowDownSLine, RiPencilLine } from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { ChipSwatch } from "@zaped/ui/components/chip";
import { ColorSwatches } from "@zaped/ui/components/color-swatches";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@zaped/ui/components/input-group";
import {
  Popover,
  PopoverContent,
  PopoverFooter,
  PopoverTrigger,
} from "@zaped/ui/components/popover";
import { TabsCount, TabsTrigger } from "@zaped/ui/components/tabs";
import { useState, type FormEvent } from "react";

import { LIST_DEFAULT_COLORS, LIST_NAME_MAX_LENGTH } from "@/constants/list";

import { LISTS_COPY, TaskTab } from "../constants";
import { countOpenInList } from "../lib/group";
import { usePlannerLists } from "../lists-context";
import type { List, TaskView, Todo } from "../types";

enum ListMenuMode {
  BROWSE = "BROWSE",
  CREATE = "CREATE",
  EDIT = "EDIT",
}

type MenuState =
  | { mode: ListMenuMode.BROWSE | ListMenuMode.CREATE }
  | { mode: ListMenuMode.EDIT; list: List };

const BROWSE: MenuState = { mode: ListMenuMode.BROWSE };

const DEFAULT_LIST_COLOR = LIST_DEFAULT_COLORS[0];

function ListForm({ list, onDone }: { list?: List; onDone: () => void }) {
  const { actions } = usePlannerLists();
  const [name, setName] = useState(list?.name ?? "");
  const [color, setColor] = useState<string>(list?.color ?? DEFAULT_LIST_COLOR);
  const isInbox = Boolean(list?.isInbox);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    if (!list) await actions.create({ name: trimmed, color });
    else await actions.update(list, isInbox ? { color } : { name: trimmed, color });
    onDone();
  };

  const remove = async () => {
    if (!list) return;
    await actions.remove(list);
    onDone();
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 p-1.5">
      <InputGroup size="sm">
        <InputGroupAddon>
          <ChipSwatch style={{ background: color }} />
        </InputGroupAddon>
        <InputGroupInput
          autoFocus
          value={name}
          disabled={isInbox}
          maxLength={LIST_NAME_MAX_LENGTH}
          onChange={(event) => setName(event.target.value)}
          placeholder={LISTS_COPY.NAME}
          aria-label={LISTS_COPY.NAME}
        />
      </InputGroup>
      <ColorSwatches
        value={color}
        onValueChange={setColor}
        colors={LIST_DEFAULT_COLORS}
        customLabel={LISTS_COPY.COLOUR}
      />
      <div className="flex items-center gap-2">
        {list && !isInbox && (
          <Button type="button" variant="outline" color="destructive" size="xs" onClick={remove}>
            {LISTS_COPY.DELETE}
          </Button>
        )}
        <div className="ml-auto flex gap-2">
          <Button type="button" variant="ghost" size="xs" onClick={onDone}>
            {LISTS_COPY.CANCEL}
          </Button>
          <Button type="submit" size="xs" disabled={!name.trim()}>
            {list ? LISTS_COPY.SAVE : LISTS_COPY.CREATE}
          </Button>
        </div>
      </div>
    </form>
  );
}

function ListRow({
  list,
  count,
  onSelect,
  onEdit,
}: {
  list: List;
  count: number;
  onSelect: () => void;
  onEdit: () => void;
}) {
  return (
    <div className="group/list-row flex items-center rounded-float-inset-4 hover:bg-accent">
      <button
        type="button"
        onClick={onSelect}
        className="flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-float-inset-4 px-2.5 text-left text-[13px] font-medium text-foreground outline-none focus-visible:shadow-focus"
      >
        <ChipSwatch style={{ background: list.color }} />
        <span className="min-w-0 flex-1 truncate">{list.name}</span>
        <span className="text-xs text-subtle-foreground tabular-nums">{count || ""}</span>
      </button>
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={`${LISTS_COPY.EDIT} ${list.name}`}
        onClick={onEdit}
        className="mr-0.5 rounded-full opacity-0 group-hover/list-row:opacity-100 focus-visible:opacity-100"
      >
        <RiPencilLine />
      </Button>
    </div>
  );
}

export function ListMenu({
  view,
  todos,
  onViewChange,
}: {
  view: TaskView;
  todos: Todo[];
  onViewChange: (view: TaskView) => void;
}) {
  const { lists, listsById } = usePlannerLists();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<MenuState>(BROWSE);
  const active = view.tab === TaskTab.LIST && view.listId ? listsById.get(view.listId) : undefined;

  const select = (list: List) => {
    onViewChange(list.isInbox ? { tab: TaskTab.INBOX } : { tab: TaskTab.LIST, listId: list.id });
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setState(BROWSE);
      }}
    >
      <PopoverTrigger render={<TabsTrigger value={TaskTab.LIST} />}>
        {active ? (
          <>
            <ChipSwatch style={{ background: active.color }} />
            <span className="max-w-28 truncate">{active.name}</span>
            <TabsCount>{countOpenInList(todos, active.id)}</TabsCount>
          </>
        ) : (
          LISTS_COPY.LISTS
        )}
        <RiArrowDownSLine />
      </PopoverTrigger>
      <PopoverContent align="end" showArrow={false} sideOffset={6} className="w-64 p-1">
        {state.mode === ListMenuMode.BROWSE ? (
          <>
            <div className="flex flex-col">
              {lists.map((list) => (
                <ListRow
                  key={list.id}
                  list={list}
                  count={countOpenInList(todos, list.id)}
                  onSelect={() => select(list)}
                  onEdit={() => setState({ mode: ListMenuMode.EDIT, list })}
                />
              ))}
            </div>
            <PopoverFooter>
              <Button
                variant="ghost"
                size="xs"
                className="rounded-float-inset-4"
                onClick={() => setState({ mode: ListMenuMode.CREATE })}
              >
                <RiAddLine data-icon="inline-start" />
                {LISTS_COPY.NEW_LIST}
              </Button>
            </PopoverFooter>
          </>
        ) : (
          <ListForm
            list={state.mode === ListMenuMode.EDIT ? state.list : undefined}
            onDone={() => setState(BROWSE)}
          />
        )}
      </PopoverContent>
    </Popover>
  );
}
