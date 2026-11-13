import { useDndContext, useDraggable } from "@dnd-kit/core";
import {
  RiAddLine,
  RiCheckLine,
  RiCloseLine,
  RiDeleteBin6Line,
  RiSubtractLine,
  RiTimeLine,
} from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import {
  EventBlock,
  EventBlockDot,
  EventBlockResize,
  EventBlockTime,
  EventBlockTitle,
} from "@zaped/ui/components/event-block";
import {
  EventCard,
  EventCardActions,
  EventCardBar,
  EventCardFooter,
  EventCardHeader,
  EventCardHeading,
  EventCardRow,
  EventCardRowContent,
  EventCardTime,
  EventCardTitle,
} from "@zaped/ui/components/event-card";
import { Popover, PopoverContent, PopoverTrigger } from "@zaped/ui/components/popover";
import { timeGridSlot, type TimeGridLane } from "@zaped/ui/components/time-grid";
import { addMinutes, format } from "date-fns";
import { useState } from "react";

import {
  DND_ID_PREFIX,
  DragKind,
  SHORT_BLOCK_MAX_MINUTES,
  SNAP_MINUTES,
  TASK_CARD_COPY,
} from "../constants";
import { usePreferences } from "@/shared/hooks/use-preferences";

import { formatClock, formatDuration, minutesOf } from "../lib/dates";
import { colorOf } from "../lib/colors";
import { dndId, dragDataOf, type DragData } from "../lib/dnd";
import { durationBounds, durationOf } from "../lib/schedule";
import { usePlannerLists } from "../lists-context";
import type { ScheduledTodo, TodoActions } from "../types";

const CARD_DATE_FORMAT = "EEE d MMM";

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
  const isBeingDragged = dragDataOf(useDndContext().active)?.todo.id === todo.id;
  const start = todo.scheduledAt;
  const duration = durationOf(todo);
  const startMinutes = minutesOf(start);
  const bounds = durationBounds(todo);
  const resizeBy = (minutes: number) =>
    actions.update(todo, {
      duration: Math.min(Math.max(duration + minutes, bounds.min), bounds.max),
    });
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
      <PopoverContent
        side="right"
        align="start"
        showArrow={false}
        className="w-90 rounded-[20px] p-5"
      >
        <EventCard>
          <EventCardHeader>
            <EventCardBar color={color} />
            <EventCardHeading>
              <EventCardTitle>
                <EventBlockDot color={color} />
                {todo.text}
              </EventCardTitle>
              <EventCardTime>
                {format(start, CARD_DATE_FORMAT)} · {range}
              </EventCardTime>
            </EventCardHeading>
            <EventCardActions>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={TASK_CARD_COPY.DELETE}
                onClick={() => actions.remove(todo)}
              >
                <RiDeleteBin6Line />
              </Button>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={TASK_CARD_COPY.CLOSE}
                onClick={() => setOpen(false)}
              >
                <RiCloseLine />
              </Button>
            </EventCardActions>
          </EventCardHeader>
          <EventCardRow>
            <RiTimeLine />
            <EventCardRowContent>{formatDuration(duration)}</EventCardRowContent>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={TASK_CARD_COPY.SHORTER}
              disabled={duration <= bounds.min}
              onClick={() => resizeBy(-SNAP_MINUTES)}
            >
              <RiSubtractLine />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={TASK_CARD_COPY.LONGER}
              disabled={duration >= bounds.max}
              onClick={() => resizeBy(SNAP_MINUTES)}
            >
              <RiAddLine />
            </Button>
          </EventCardRow>
          <EventCardFooter>
            <Button
              variant="outline"
              size="xs"
              onClick={() => actions.update(todo, { scheduledAt: null })}
            >
              {TASK_CARD_COPY.UNSCHEDULE}
            </Button>
            <Button size="xs" onClick={() => actions.toggle(todo)}>
              <RiCheckLine />
              {todo.completed ? TASK_CARD_COPY.MARK_NOT_DONE : TASK_CARD_COPY.MARK_DONE}
            </Button>
          </EventCardFooter>
        </EventCard>
      </PopoverContent>
    </Popover>
  );
}
