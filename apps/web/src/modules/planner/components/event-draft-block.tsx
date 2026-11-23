import { EventBlock, EventBlockTime, EventBlockTitle } from "@zaped/ui/components/event-block";
import { MonthGridEvent, MonthGridEventTitle } from "@zaped/ui/components/month-grid";
import { Popover, PopoverContent, PopoverTrigger } from "@zaped/ui/components/popover";
import { timeGridSlot } from "@zaped/ui/components/time-grid";
import { addMinutes } from "date-fns";
import { useState, type ReactElement } from "react";

import { usePreferences } from "@/shared/hooks/use-preferences";

import { CALENDAR_EVENT_COPY, DRAFT_EVENT_COLOR, MINUTES_PER_HOUR } from "../constants";
import { useCalendarEventActions } from "../hooks/use-calendar-event-actions";
import { useWritableCalendars } from "../hooks/use-writable-calendars";
import type { EventDraft } from "../hooks/use-event-draft";
import {
  eventTimesOf,
  localTimeZone,
  timedComposerTimes,
  type ComposerTimes,
} from "../lib/composer-times";
import { atMinutes, formatClock } from "../lib/dates";
import { CalendarEventComposer, type ComposerFields } from "./calendar-event-composer";
import { ConnectCalendarCard } from "./connect-calendar-card";

function NewEventPopover({
  times,
  waiting = false,
  trigger,
  onDone,
}: {
  times: ComposerTimes;
  waiting?: boolean;
  trigger: (pendingTitle: string | null) => ReactElement;
  onDone: () => void;
}) {
  const { create } = useCalendarEventActions();
  const { isEmpty: noCalendar } = useWritableCalendars();
  const [pendingTitle, setPendingTitle] = useState<string | null>(null);

  const submit = async (fields: ComposerFields) => {
    const eventTimes = eventTimesOf(fields.times, localTimeZone());
    if (!eventTimes) return;
    setPendingTitle(fields.title);
    await create({
      calendarId: fields.calendarId,
      title: fields.title,
      description: fields.description || undefined,
      location: fields.location || undefined,
      times: eventTimes,
    }).catch(() => undefined);
    onDone();
  };

  return (
    <Popover
      open={!waiting && pendingTitle === null}
      onOpenChange={(next) => {
        if (!next && pendingTitle === null) onDone();
      }}
    >
      <PopoverTrigger render={trigger(pendingTitle)} />
      <PopoverContent
        side="right"
        align="start"
        showArrow={false}
        className={noCalendar ? "w-90 rounded-[20px] p-5" : "w-120 rounded-[20px] p-0"}
      >
        {noCalendar ? (
          <ConnectCalendarCard onClose={onDone} />
        ) : (
          <CalendarEventComposer
            initial={{ title: "", description: "", location: "", times }}
            submitLabel={CALENDAR_EVENT_COPY.CREATE}
            pickCalendar
            onSubmit={submit}
            onClose={onDone}
          />
        )}
      </PopoverContent>
    </Popover>
  );
}

export function EventDraftBlock({ draft, onDone }: { draft: EventDraft; onDone: () => void }) {
  const { clockFormat } = usePreferences().preferences;
  const startsAt = atMinutes(draft.day, draft.start);
  const endsAt = atMinutes(draft.day, draft.end);
  const range = `${formatClock(startsAt, clockFormat)} – ${formatClock(endsAt, clockFormat)}`;

  return (
    <NewEventPopover
      times={timedComposerTimes(startsAt, endsAt)}
      waiting={draft.selecting}
      onDone={onDone}
      trigger={(pendingTitle) => (
        <EventBlock
          variant="draft"
          pending={pendingTitle !== null}
          style={timeGridSlot(draft.start, draft.end)}
        >
          <EventBlockTitle>{pendingTitle ?? CALENDAR_EVENT_COPY.NO_TITLE}</EventBlockTitle>
          <EventBlockTime>{range}</EventBlockTime>
        </EventBlock>
      )}
    />
  );
}

export function MonthDraftChip({ day, onDone }: { day: Date; onDone: () => void }) {
  const { dayStartHour, blockMinutes } = usePreferences().preferences;
  const startsAt = atMinutes(day, dayStartHour * MINUTES_PER_HOUR);

  return (
    <NewEventPopover
      times={timedComposerTimes(startsAt, addMinutes(startsAt, blockMinutes))}
      onDone={onDone}
      trigger={(pendingTitle) => (
        <MonthGridEvent
          color={DRAFT_EVENT_COLOR}
          className="outline-[1.5px] -outline-offset-[1.5px] outline-purple-500 outline-dashed"
        >
          <MonthGridEventTitle>{pendingTitle ?? CALENDAR_EVENT_COPY.NO_TITLE}</MonthGridEventTitle>
        </MonthGridEvent>
      )}
    />
  );
}
