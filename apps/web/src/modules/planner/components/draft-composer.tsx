import { Popover, PopoverContent } from "@zaped/ui/components/popover";
import { addMinutes } from "date-fns";
import { useMemo, useRef } from "react";

import { usePreferences } from "@/shared/hooks/use-preferences";

import { CALENDAR_EVENT_COPY, MINUTES_PER_HOUR } from "../constants";
import { useCalendarEventActions } from "../hooks/use-calendar-event-actions";
import { DraftKind, isComposing, useDraft, type Draft } from "../hooks/use-draft";
import { useWritableCalendars } from "../hooks/use-writable-calendars";
import {
  eventTimesOf,
  localTimeZone,
  timedComposerTimes,
  type ComposerTimes,
} from "../lib/composer-times";
import { atMinutes } from "../lib/dates";
import { DRAFT_SURFACE_SELECTOR } from "../lib/event-popover";
import { CalendarEventComposer, type ComposerFields } from "./calendar-event-composer";
import { ConnectCalendarCard } from "./connect-calendar-card";

function useLastRectAnchor(element: Element | null) {
  const last = useRef(new DOMRect());
  return useMemo(
    () => ({
      contextElement: element ?? undefined,
      getBoundingClientRect: () => {
        if (element?.isConnected) last.current = element.getBoundingClientRect();
        return last.current;
      },
    }),
    [element],
  );
}

function useComposerTimes(draft: Draft | null): ComposerTimes | null {
  const { dayStartHour, blockMinutes } = usePreferences().preferences;
  if (!draft) return null;
  if (draft.kind === DraftKind.TIMED) {
    return timedComposerTimes(atMinutes(draft.day, draft.start), atMinutes(draft.day, draft.end));
  }
  const startsAt = atMinutes(draft.day, dayStartHour * MINUTES_PER_HOUR);
  return timedComposerTimes(startsAt, addMinutes(startsAt, blockMinutes));
}

function NewEventContent({ times }: { times: ComposerTimes }) {
  const { create } = useCalendarEventActions();
  const { isEmpty: noCalendar } = useWritableCalendars();
  const { submit: markPending, clear } = useDraft.getState();

  const submit = async (fields: ComposerFields) => {
    const eventTimes = eventTimesOf(fields.times, localTimeZone());
    if (!eventTimes) return;
    markPending(fields.title);
    await create({
      calendarId: fields.calendarId,
      title: fields.title,
      description: fields.description || undefined,
      location: fields.location || undefined,
      times: eventTimes,
    }).catch(() => undefined);
    useDraft.getState().clear();
  };

  if (noCalendar) {
    return (
      <div className="w-90 p-3">
        <ConnectCalendarCard onClose={clear} />
      </div>
    );
  }
  return (
    <div className="w-120">
      <CalendarEventComposer
        initial={{ title: "", description: "", location: "", times }}
        submitLabel={CALENDAR_EVENT_COPY.CREATE}
        pickCalendar
        onSubmit={submit}
        onClose={clear}
      />
    </div>
  );
}

const pressedDraftSurface = (event: Event | undefined) =>
  event?.target instanceof Element && event.target.matches(DRAFT_SURFACE_SELECTOR);

export function DraftComposer() {
  const draft = useDraft((state) => state.draft);
  const pendingTitle = useDraft((state) => state.pendingTitle);
  const anchor = useLastRectAnchor(useDraft((state) => state.anchor));
  const times = useComposerTimes(draft);
  const shown = useRef<{ key: string; times: ComposerTimes } | null>(null);
  const open = isComposing(draft) && pendingTitle === null;
  if (open && times) shown.current = { key: draftKey(draft), times };

  return (
    <Popover
      open={open}
      onOpenChange={(next, { event }) => {
        if (next || pressedDraftSurface(event)) return;
        useDraft.getState().clear();
      }}
    >
      <PopoverContent anchor={anchor} side="right" align="start" showArrow={false} className="p-0">
        {shown.current && <NewEventContent key={shown.current.key} times={shown.current.times} />}
      </PopoverContent>
    </Popover>
  );
}

const draftKey = (draft: Draft | null) =>
  draft === null
    ? "none"
    : draft.kind === DraftKind.TIMED
      ? `${draft.day.toISOString()}-${draft.start}-${draft.end}`
      : `${draft.day.toISOString()}-month`;
