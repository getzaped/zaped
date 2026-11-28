import { EventBlock, EventBlockTime, EventBlockTitle } from "@zaped/ui/components/event-block";
import { timeGridSlot, type TimeGridLane } from "@zaped/ui/components/time-grid";

import { usePreferences } from "@/shared/hooks/use-preferences";

import { SHORT_BLOCK_MAX_MINUTES } from "../constants";
import { formatClock } from "../lib/dates";
import { eventTitle, isDeclined, type EventSegment } from "../lib/events";
import { CalendarEventPopover } from "./calendar-event-card";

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

  return (
    <CalendarEventPopover
      event={event}
      trigger={
        <EventBlock
          color={event.calendarColor}
          data-event-id={event.id}
          past={isDeclined(event)}
          size={short ? "short" : "default"}
          style={timeGridSlot(start, end, lane)}
        >
          <EventBlockTitle>{eventTitle(event)}</EventBlockTitle>
          <EventBlockTime>{short ? startLabel : range}</EventBlockTime>
        </EventBlock>
      }
    />
  );
}
