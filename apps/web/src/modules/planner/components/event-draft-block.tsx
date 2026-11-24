import { EventBlock, EventBlockTime, EventBlockTitle } from "@zaped/ui/components/event-block";
import { MonthGridEvent, MonthGridEventTitle } from "@zaped/ui/components/month-grid";
import { timeGridSlot } from "@zaped/ui/components/time-grid";

import { usePreferences } from "@/shared/hooks/use-preferences";

import { CALENDAR_EVENT_COPY, DRAFT_EVENT_COLOR } from "../constants";
import { useDraft } from "../hooks/use-draft";
import { atMinutes, formatClock } from "../lib/dates";

const anchorRef = (element: Element | null) => {
  if (element) useDraft.getState().setAnchor(element);
};

export function EventDraftBlock({ day, start, end }: { day: Date; start: number; end: number }) {
  const { clockFormat } = usePreferences().preferences;
  const pendingTitle = useDraft((state) => state.pendingTitle);
  const range = `${formatClock(atMinutes(day, start), clockFormat)} – ${formatClock(atMinutes(day, end), clockFormat)}`;

  return (
    <EventBlock
      ref={anchorRef}
      variant="draft"
      pending={pendingTitle !== null}
      style={timeGridSlot(start, end)}
    >
      <EventBlockTitle>{pendingTitle ?? CALENDAR_EVENT_COPY.NO_TITLE}</EventBlockTitle>
      <EventBlockTime>{range}</EventBlockTime>
    </EventBlock>
  );
}

export function MonthDraftChip() {
  const pendingTitle = useDraft((state) => state.pendingTitle);

  return (
    <MonthGridEvent
      ref={anchorRef}
      color={DRAFT_EVENT_COLOR}
      className="outline-[1.5px] -outline-offset-[1.5px] outline-purple-500 outline-dashed"
    >
      <MonthGridEventTitle>{pendingTitle ?? CALENDAR_EVENT_COPY.NO_TITLE}</MonthGridEventTitle>
    </MonthGridEvent>
  );
}
