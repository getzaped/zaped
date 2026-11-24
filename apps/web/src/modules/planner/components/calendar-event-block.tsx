import { useDndContext, useDraggable } from "@dnd-kit/core";
import {
  EventBlock,
  EventBlockResize,
  EventBlockTime,
  EventBlockTitle,
} from "@zaped/ui/components/event-block";
import { PopoverTrigger } from "@zaped/ui/components/popover";
import { timeGridSlot, type TimeGridLane } from "@zaped/ui/components/time-grid";

import { usePreferences } from "@/shared/hooks/use-preferences";

import { isSameDay, subMinutes } from "date-fns";

import { DND_ID_PREFIX, DragKind, SHORT_BLOCK_MAX_MINUTES } from "../constants";
import { formatClock } from "../lib/dates";
import { dndEventId, draggedEventOf, type DragData } from "../lib/dnd";
import { eventTitle, isDeclined, type EventSegment } from "../lib/events";
import { PlannerPopoverType, plannerPopover } from "../lib/planner-popover";

export function CalendarEventBlock({
  segment,
  lane,
}: {
  segment: EventSegment;
  lane?: TimeGridLane;
}) {
  const { clockFormat } = usePreferences().preferences;
  const { event, start, end } = segment;
  const short = end - start <= SHORT_BLOCK_MAX_MINUTES;
  const startLabel = formatClock(event.startsAt, clockFormat);
  const range = `${startLabel} – ${formatClock(event.endsAt, clockFormat)}`;
  const draggable = event.isEditable && isSameDay(event.startsAt, subMinutes(event.endsAt, 1));
  const moveData: DragData = { kind: DragKind.EVENT_MOVE, event };
  const resizeData: DragData = { kind: DragKind.EVENT_RESIZE, event };
  const move = useDraggable({
    id: dndEventId(DND_ID_PREFIX.EVENT, event),
    data: moveData,
    disabled: !draggable,
  });
  const resize = useDraggable({
    id: dndEventId(DND_ID_PREFIX.EVENT_RESIZE, event),
    data: resizeData,
    disabled: !draggable,
  });
  const isBeingDragged = draggedEventOf(useDndContext().active)?.id === event.id;

  return (
    <PopoverTrigger
      handle={plannerPopover}
      payload={{ type: PlannerPopoverType.EVENT, event }}
      render={
        <EventBlock
          ref={move.setNodeRef}
          {...(draggable ? move.attributes : {})}
          {...(draggable ? move.listeners : {})}
          color={event.calendarColor}
          data-event-id={event.id}
          past={isDeclined(event) || isBeingDragged}
          size={short ? "short" : "default"}
          style={timeGridSlot(start, end, lane)}
        >
          <EventBlockTitle>{eventTitle(event)}</EventBlockTitle>
          <EventBlockTime>{short ? startLabel : range}</EventBlockTime>
          {draggable && <EventBlockResize ref={resize.setNodeRef} {...resize.listeners} />}
        </EventBlock>
      }
    />
  );
}
