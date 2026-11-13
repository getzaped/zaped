import {
  RiCalendarCheckLine,
  RiCalendarCloseLine,
  RiDeleteBin6Line,
  RiFlag2Line,
  RiFolderTransferLine,
  RiMore2Fill,
} from "@remixicon/react";
import { useDraggable } from "@dnd-kit/core";
import { TodoPriority } from "@/constants/todo";
import { Button } from "@zaped/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@zaped/ui/components/dropdown-menu";
import {
  TaskRow,
  TaskRowActions,
  TaskRowCheck,
  TaskRowContent,
  TaskRowFlag,
  TaskRowGrip,
  TaskRowMeta,
  TaskRowTitle,
  TaskRowWhen,
} from "@zaped/ui/components/task-row";
import { ChipSwatch } from "@zaped/ui/components/chip";
import { addDays } from "date-fns";
import type { PointerEvent } from "react";

import { usePreferences } from "@/shared/hooks/use-preferences";

import {
  DND_ID_PREFIX,
  DragKind,
  DUE_SHORTCUT_OPTIONS,
  NO_PRIORITY_OPTION,
  PRIORITY_OPTIONS,
  LISTS_COPY,
  TASK_MENU_COPY,
  TASK_ROW_COPY,
} from "../constants";
import {
  formatDuration,
  formatRelativeDay,
  formatSchedule,
  fromDayKey,
  toDayKey,
} from "../lib/dates";
import { colorOf } from "../lib/colors";
import { dndId, type DragData } from "../lib/dnd";
import { usePlannerLists } from "../lists-context";
import type { Todo, TodoActions } from "../types";

const stopPropagation = (event: PointerEvent) => event.stopPropagation();

const NO_PRIORITY_VALUE = String(NO_PRIORITY_OPTION.value);

function TaskWhen({ todo, today }: { todo: Todo; today: Date }) {
  const { clockFormat } = usePreferences().preferences;
  if (todo.scheduledAt) {
    return (
      <TaskRowWhen>
        <RiCalendarCheckLine />
        {formatSchedule(todo.scheduledAt, today, clockFormat)}
      </TaskRowWhen>
    );
  }
  if (todo.dueOn) {
    return <TaskRowWhen>{formatRelativeDay(fromDayKey(todo.dueOn), today)}</TaskRowWhen>;
  }
  if (todo.duration) {
    return <TaskRowWhen>~{formatDuration(todo.duration)}</TaskRowWhen>;
  }
  return null;
}

function TaskMenu({ todo, today, actions }: { todo: Todo; today: Date; actions: TodoActions }) {
  const { lists } = usePlannerLists();
  const hasDate = Boolean(todo.dueOn || todo.scheduledAt);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`${TASK_MENU_COPY.MORE} ${todo.text}`}
          />
        }
      >
        <RiMore2Fill />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {DUE_SHORTCUT_OPTIONS.map(({ value, label, icon: Icon, offsetDays }) => (
          <DropdownMenuItem
            key={value}
            onClick={() => actions.update(todo, { dueOn: toDayKey(addDays(today, offsetDays)) })}
          >
            <Icon />
            {label}
          </DropdownMenuItem>
        ))}
        {hasDate && (
          <DropdownMenuItem
            onClick={() => actions.update(todo, { dueOn: null, scheduledAt: null })}
          >
            <RiCalendarCloseLine />
            {TASK_MENU_COPY.REMOVE_DATE}
          </DropdownMenuItem>
        )}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <RiFolderTransferLine />
            {LISTS_COPY.MOVE_TO}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup
              value={todo.listId}
              onValueChange={(listId: string) => actions.update(todo, { listId })}
            >
              {lists.map((list) => (
                <DropdownMenuRadioItem key={list.id} value={list.id}>
                  <ChipSwatch style={{ background: list.color }} />
                  {list.name}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <RiFlag2Line />
            {TASK_MENU_COPY.PRIORITY}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup
              value={String(todo.priority)}
              onValueChange={(value: string) =>
                actions.update(todo, {
                  priority: value === NO_PRIORITY_VALUE ? null : Number(value),
                })
              }
            >
              {PRIORITY_OPTIONS.map(({ value, label }) => (
                <DropdownMenuRadioItem key={value} value={String(value)}>
                  {label}
                </DropdownMenuRadioItem>
              ))}
              <DropdownMenuRadioItem value={NO_PRIORITY_VALUE}>
                {NO_PRIORITY_OPTION.label}
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => actions.remove(todo)}>
          <RiDeleteBin6Line />
          {TASK_MENU_COPY.DELETE}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function TaskItem({
  todo,
  today,
  actions,
}: {
  todo: Todo;
  today: Date;
  actions: TodoActions;
}) {
  const { listsById } = usePlannerLists();
  const data: DragData = { kind: DragKind.SCHEDULE, todo };
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: dndId(DND_ID_PREFIX.TASK, todo),
    data,
  });

  return (
    <TaskRow
      ref={setNodeRef}
      {...listeners}
      data-task-id={todo.id}
      layout="inline"
      done={todo.completed}
      scheduled={Boolean(todo.scheduledAt)}
      dragging={isDragging}
      className="cursor-grab"
    >
      <TaskRowGrip
        ref={setActivatorNodeRef}
        {...attributes}
        aria-label={`${TASK_ROW_COPY.MOVE} ${todo.text}`}
      />
      <TaskRowCheck
        onPointerDown={stopPropagation}
        color={colorOf(todo, listsById)}
        checked={todo.completed}
        onCheckedChange={() => actions.toggle(todo)}
        aria-label={`${TASK_ROW_COPY.COMPLETE} ${todo.text}`}
      />
      <TaskRowContent>
        <TaskRowTitle>
          {todo.text}
          {todo.priority === TodoPriority.HIGH && <TaskRowFlag />}
        </TaskRowTitle>
        <TaskRowMeta>
          <TaskWhen todo={todo} today={today} />
        </TaskRowMeta>
      </TaskRowContent>
      <TaskRowActions onPointerDown={stopPropagation}>
        <TaskMenu todo={todo} today={today} actions={actions} />
      </TaskRowActions>
    </TaskRow>
  );
}
