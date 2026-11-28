import { EventBlock, EventBlockTime, EventBlockTitle } from "@zaped/ui/components/event-block";
import { Popover, PopoverContent, PopoverTrigger } from "@zaped/ui/components/popover";
import { timeGridSlot } from "@zaped/ui/components/time-grid";
import { addDays, format } from "date-fns";
import { useState } from "react";

import { usePreferences } from "@/shared/hooks/use-preferences";

import { CALENDAR_EVENT_COPY, EVENT_CARD_FORMAT } from "../constants";
import { atMinutes, formatClock, toDayKey } from "../lib/dates";
import { useCalendarEventActions } from "../hooks/use-calendar-event-actions";
import type { EventDraft } from "../hooks/use-event-draft";
import { CalendarEventComposer, type ComposerFields } from "./calendar-event-composer";

const localTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export function EventDraftBlock({ draft, onDone }: { draft: EventDraft; onDone: () => void }) {
  const { clockFormat } = usePreferences().preferences;
  const { create } = useCalendarEventActions();
  const [pendingTitle, setPendingTitle] = useState<string | null>(null);
  const startsAt = atMinutes(draft.day, draft.start);
  const endsAt = atMinutes(draft.day, draft.end);
  const range = `${formatClock(startsAt, clockFormat)} – ${formatClock(endsAt, clockFormat)}`;
  const day = format(draft.day, EVENT_CARD_FORMAT.DAY);

  const submit = async (fields: ComposerFields) => {
    setPendingTitle(fields.title);
    const times = fields.isAllDay
      ? { startDate: toDayKey(draft.day), endDate: toDayKey(addDays(draft.day, 1)) }
      : { startsAt, endsAt, timeZone: localTimeZone() };
    await create({
      calendarId: fields.calendarId,
      title: fields.title,
      description: fields.description || undefined,
      location: fields.location || undefined,
      times,
    }).catch(() => undefined);
    onDone();
  };

  const open = !draft.selecting && pendingTitle === null;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (!next && pendingTitle === null) onDone();
      }}
    >
      <PopoverTrigger
        render={
          <EventBlock
            variant="draft"
            pending={pendingTitle !== null}
            style={timeGridSlot(draft.start, draft.end)}
          />
        }
      >
        <EventBlockTitle>{pendingTitle ?? CALENDAR_EVENT_COPY.NO_TITLE}</EventBlockTitle>
        <EventBlockTime>{range}</EventBlockTime>
      </PopoverTrigger>
      <PopoverContent
        side="right"
        align="start"
        showArrow={false}
        className="w-120 rounded-[20px] p-0"
      >
        <CalendarEventComposer
          initial={{ title: "", description: "", location: "", isAllDay: false }}
          when={{ timed: `${day} · ${range}`, allDay: day }}
          submitLabel={CALENDAR_EVENT_COPY.CREATE}
          pickCalendar
          onSubmit={submit}
        />
      </PopoverContent>
    </Popover>
  );
}
