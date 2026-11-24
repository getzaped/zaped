import {
  RiAddLine,
  RiCheckLine,
  RiCloseLine,
  RiDeleteBin6Line,
  RiSubtractLine,
  RiTimeLine,
} from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { EventBlockDot } from "@zaped/ui/components/event-block";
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
import { PopoverContent } from "@zaped/ui/components/popover";
import { addMinutes, format } from "date-fns";

import { usePreferences } from "@/shared/hooks/use-preferences";

import { SNAP_MINUTES, TASK_CARD_COPY } from "../constants";
import { colorOf } from "../lib/colors";
import { formatClock, formatDuration } from "../lib/dates";
import { durationBounds, durationOf } from "../lib/schedule";
import { usePlannerLists } from "../lists-context";
import type { ScheduledTodo, TodoActions } from "../types";

const CARD_DATE_FORMAT = "EEE d MMM";

export function TaskCardPopup({
  todo,
  actions,
  onClose,
}: {
  todo: ScheduledTodo;
  actions: TodoActions;
  onClose: () => void;
}) {
  const color = colorOf(todo, usePlannerLists().listsById);
  const { clockFormat } = usePreferences().preferences;
  const start = todo.scheduledAt;
  const duration = durationOf(todo);
  const bounds = durationBounds(todo);
  const range = `${formatClock(start, clockFormat)} – ${formatClock(addMinutes(start, duration), clockFormat)}`;
  const resizeBy = (minutes: number) =>
    actions.update(todo, {
      duration: Math.min(Math.max(duration + minutes, bounds.min), bounds.max),
    });

  return (
    <PopoverContent
      side="right"
      align="start"
      showArrow={false}
      className="w-90 rounded-[20px] p-4"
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
              onClick={onClose}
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
            className="-ml-1"
            onClick={() => actions.update(todo, { scheduledAt: null })}
          >
            {TASK_CARD_COPY.UNSCHEDULE}
          </Button>
          <Button size="xs" className="-mr-1" onClick={() => actions.toggle(todo)}>
            <RiCheckLine />
            {todo.completed ? TASK_CARD_COPY.MARK_NOT_DONE : TASK_CARD_COPY.MARK_DONE}
          </Button>
        </EventCardFooter>
      </EventCard>
    </PopoverContent>
  );
}
