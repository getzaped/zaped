import { RiCheckLine, RiCloseLine, RiDeleteBin6Line, RiTimeLine } from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import {
  EventBlock,
  EventBlockDot,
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
import { timeGridSlot } from "@zaped/ui/components/time-grid";
import { addMinutes, format } from "date-fns";
import { useState, type CSSProperties } from "react";

import {
  DEFAULT_DURATION_MINUTES,
  SHORT_BLOCK_MAX_MINUTES,
  TASK_BLOCK_COLOR,
  TASK_CARD_COPY,
} from "../constants";
import { formatClock, formatDuration, minutesOf } from "../lib/dates";
import type { ScheduledTodo, TodoActions } from "../types";

const CARD_DATE_FORMAT = "EEE d MMM";

const CARD_DOT_STYLE = {
  "--event-bar": `var(--color-${TASK_BLOCK_COLOR}-500)`,
} as CSSProperties;

export function TaskBlock({ todo, actions }: { todo: ScheduledTodo; actions: TodoActions }) {
  const [open, setOpen] = useState(false);
  const start = todo.scheduledAt;
  const duration = todo.duration ?? DEFAULT_DURATION_MINUTES;
  const startMinutes = minutesOf(start);
  const range = `${formatClock(start)} – ${formatClock(addMinutes(start, duration))}`;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <EventBlock
            variant="task"
            color={TASK_BLOCK_COLOR}
            past={todo.completed}
            size={duration <= SHORT_BLOCK_MAX_MINUTES ? "short" : "default"}
            style={timeGridSlot(startMinutes, startMinutes + duration)}
          />
        }
      >
        <EventBlockTitle>
          <EventBlockDot />
          {todo.text}
        </EventBlockTitle>
        <EventBlockTime>{range}</EventBlockTime>
      </PopoverTrigger>
      <PopoverContent
        side="right"
        align="start"
        showArrow={false}
        className="w-90 rounded-[20px] p-5"
      >
        <EventCard>
          <EventCardHeader>
            <EventCardBar color={TASK_BLOCK_COLOR} />
            <EventCardHeading>
              <EventCardTitle>
                <EventBlockDot style={CARD_DOT_STYLE} />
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
                aria-label={TASK_CARD_COPY.delete}
                onClick={() => actions.remove(todo)}
              >
                <RiDeleteBin6Line />
              </Button>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={TASK_CARD_COPY.close}
                onClick={() => setOpen(false)}
              >
                <RiCloseLine />
              </Button>
            </EventCardActions>
          </EventCardHeader>
          <EventCardRow>
            <RiTimeLine />
            <EventCardRowContent>{formatDuration(duration)}</EventCardRowContent>
          </EventCardRow>
          <EventCardFooter>
            <Button
              variant="outline"
              size="xs"
              onClick={() => actions.update(todo, { scheduledAt: null })}
            >
              {TASK_CARD_COPY.unschedule}
            </Button>
            <Button size="xs" onClick={() => actions.toggle(todo)}>
              <RiCheckLine />
              {todo.completed ? TASK_CARD_COPY.markNotDone : TASK_CARD_COPY.markDone}
            </Button>
          </EventCardFooter>
        </EventCard>
      </PopoverContent>
    </Popover>
  );
}
