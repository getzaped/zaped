import {
  RiCalendarCheckLine,
  RiCalendarCloseLine,
  RiDeleteBin6Line,
  RiFlag2Line,
  RiMore2Fill,
} from "@remixicon/react";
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
  TaskRowMeta,
  TaskRowTitle,
  TaskRowWhen,
} from "@zaped/ui/components/task-row";
import { addDays } from "date-fns";

import {
  DUE_SHORTCUT_OPTIONS,
  NO_PRIORITY_OPTION,
  PRIORITY_OPTIONS,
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
import type { Todo, TodoActions } from "../types";

const NO_PRIORITY_VALUE = String(NO_PRIORITY_OPTION.value);

function TaskWhen({ todo, today }: { todo: Todo; today: Date }) {
  if (todo.scheduledAt) {
    return (
      <TaskRowWhen>
        <RiCalendarCheckLine />
        {formatSchedule(todo.scheduledAt, today)}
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
  const hasDate = Boolean(todo.dueOn || todo.scheduledAt);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`${TASK_MENU_COPY.more} ${todo.text}`}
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
            {TASK_MENU_COPY.removeDate}
          </DropdownMenuItem>
        )}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <RiFlag2Line />
            {TASK_MENU_COPY.priority}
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
          {TASK_MENU_COPY.delete}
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
  return (
    <TaskRow layout="inline" done={todo.completed} scheduled={Boolean(todo.scheduledAt)}>
      <TaskRowCheck
        checked={todo.completed}
        onCheckedChange={() => actions.toggle(todo)}
        aria-label={`${TASK_ROW_COPY.complete} ${todo.text}`}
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
      <TaskRowActions>
        <TaskMenu todo={todo} today={today} actions={actions} />
      </TaskRowActions>
    </TaskRow>
  );
}
