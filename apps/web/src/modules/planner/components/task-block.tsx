import { useDndContext, useDraggable } from "@dnd-kit/core";
import {
  EventBlock,
  EventBlockDot,
  EventBlockResize,
  EventBlockTime,
  EventBlockTitle,
} from "@zaped/ui/components/event-block";
import { Popover, PopoverTrigger } from "@zaped/ui/components/popover";
import { timeGridSlot, type TimeGridLane } from "@zaped/ui/components/time-grid";
import { addMinutes } from "date-fns";
import { useState } from "react";

import { usePreferences } from "@/shared/hooks/use-preferences";

import { DND_ID_PREFIX, DragKind, SHORT_BLOCK_MAX_MINUTES } from "../constants";
import { colorOf } from "../lib/colors";
import { formatClock, minutesOf } from "../lib/dates";
import { dndId, draggedTaskOf, type DragData } from "../lib/dnd";
import { durationOf } from "../lib/schedule";
import { usePlannerLists } from "../lists-context";
import type { ScheduledTodo, TodoActions } from "../types";
import { TaskCardPopup } from "./task-card";

export function TaskBlock({
  todo,
  actions,
  lane,
}: {
  todo: ScheduledTodo;
  actions: TodoActions;
  lane?: TimeGridLane;
}) {
  const [open, setOpen] = useState(false);
  const color = colorOf(todo, usePlannerLists().listsById);
  const { clockFormat } = usePreferences().preferences;
  const moveData: DragData = { kind: DragKind.MOVE, todo };
  const resizeData: DragData = { kind: DragKind.RESIZE, todo };
  const move = useDraggable({ id: dndId(DND_ID_PREFIX.BLOCK, todo), data: moveData });
  const resize = useDraggable({ id: dndId(DND_ID_PREFIX.RESIZE, todo), data: resizeData });
  const isBeingDragged = draggedTaskOf(useDndContext().active)?.id === todo.id;
  const start = todo.scheduledAt;
  const duration = durationOf(todo);
  const startMinutes = minutesOf(start);
  const startLabel = formatClock(start, clockFormat);
  const range = `${startLabel} – ${formatClock(addMinutes(start, duration), clockFormat)}`;
  const short = duration <= SHORT_BLOCK_MAX_MINUTES;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <EventBlock
            variant="task"
            color={color}
            ref={move.setNodeRef}
            data-task-id={todo.id}
            {...move.attributes}
            {...move.listeners}
            past={todo.completed || isBeingDragged}
            size={short ? "short" : "default"}
            style={timeGridSlot(startMinutes, startMinutes + duration, lane)}
          />
        }
      >
        <EventBlockTitle>
          <EventBlockDot />
          {todo.text}
        </EventBlockTitle>
        <EventBlockTime>{short ? startLabel : range}</EventBlockTime>
        <EventBlockResize ref={resize.setNodeRef} {...resize.listeners} />
      </PopoverTrigger>
      <TaskCardPopup todo={todo} actions={actions} onClose={() => setOpen(false)} />
    </Popover>
  );
}
