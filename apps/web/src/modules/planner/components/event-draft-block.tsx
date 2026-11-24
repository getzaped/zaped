import { EventBlock, EventBlockTime, EventBlockTitle } from "@zaped/ui/components/event-block";
import { MonthGridEvent, MonthGridEventTitle } from "@zaped/ui/components/month-grid";
import { PopoverTrigger } from "@zaped/ui/components/popover";
import { timeGridSlot } from "@zaped/ui/components/time-grid";
import { addMinutes } from "date-fns";
import { useEffect, type ReactElement } from "react";

import { usePreferences } from "@/shared/hooks/use-preferences";

import { CALENDAR_EVENT_COPY, DRAFT_EVENT_COLOR, MINUTES_PER_HOUR } from "../constants";
import { useDraft } from "../hooks/use-draft";
import { timedComposerTimes, type ComposerTimes } from "../lib/composer-times";
import { atMinutes, formatClock } from "../lib/dates";
import { DRAFT_TRIGGER_ID, PlannerPopoverType, plannerPopover } from "../lib/planner-popover";

function DraftTrigger({
  times,
  ready,
  render,
}: {
  times: ComposerTimes;
  ready: boolean;
  render: ReactElement;
}) {
  useEffect(() => {
    if (ready) plannerPopover.open(DRAFT_TRIGGER_ID);
  }, [ready]);

  return (
    <PopoverTrigger
      handle={plannerPopover}
      id={DRAFT_TRIGGER_ID}
      payload={{ type: PlannerPopoverType.DRAFT, times }}
      render={render}
    />
  );
}

export function EventDraftBlock({
  day,
  start,
  end,
  selecting,
}: {
  day: Date;
  start: number;
  end: number;
  selecting: boolean;
}) {
  const { clockFormat } = usePreferences().preferences;
  const pendingTitle = useDraft((state) => state.pendingTitle);
  const startsAt = atMinutes(day, start);
  const endsAt = atMinutes(day, end);
  const range = `${formatClock(startsAt, clockFormat)} – ${formatClock(endsAt, clockFormat)}`;

  return (
    <DraftTrigger
      times={timedComposerTimes(startsAt, endsAt)}
      ready={!selecting && pendingTitle === null}
      render={
        <EventBlock
          variant="draft"
          pending={pendingTitle !== null}
          style={timeGridSlot(start, end)}
        >
          <EventBlockTitle>{pendingTitle ?? CALENDAR_EVENT_COPY.NO_TITLE}</EventBlockTitle>
          <EventBlockTime>{range}</EventBlockTime>
        </EventBlock>
      }
    />
  );
}

export function MonthDraftChip({ day }: { day: Date }) {
  const { dayStartHour, blockMinutes } = usePreferences().preferences;
  const pendingTitle = useDraft((state) => state.pendingTitle);
  const startsAt = atMinutes(day, dayStartHour * MINUTES_PER_HOUR);

  return (
    <DraftTrigger
      times={timedComposerTimes(startsAt, addMinutes(startsAt, blockMinutes))}
      ready={pendingTitle === null}
      render={
        <MonthGridEvent
          color={DRAFT_EVENT_COLOR}
          className="outline-[1.5px] -outline-offset-[1.5px] outline-purple-500 outline-dashed"
        >
          <MonthGridEventTitle>{pendingTitle ?? CALENDAR_EVENT_COPY.NO_TITLE}</MonthGridEventTitle>
        </MonthGridEvent>
      }
    />
  );
}
