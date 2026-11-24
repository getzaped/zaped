import { Popover, PopoverContent } from "@zaped/ui/components/popover";

import { CALENDAR_EVENT_COPY } from "../constants";
import { useCalendarEventActions } from "../hooks/use-calendar-event-actions";
import { useDraft } from "../hooks/use-draft";
import { useWritableCalendars } from "../hooks/use-writable-calendars";
import { eventTimesOf, localTimeZone, type ComposerTimes } from "../lib/composer-times";
import {
  DRAFT_TRIGGER_ID,
  PlannerPopoverType,
  plannerPopover,
  type PlannerPopoverPayload,
} from "../lib/planner-popover";
import { CalendarEventCard } from "./calendar-event-card";
import { CalendarEventComposer, type ComposerFields } from "./calendar-event-composer";
import { ConnectCalendarCard } from "./connect-calendar-card";

function NewEventContent({ times }: { times: ComposerTimes }) {
  const { create } = useCalendarEventActions();
  const { isEmpty: noCalendar } = useWritableCalendars();
  const close = () => plannerPopover.close();

  const submit = async (fields: ComposerFields) => {
    const eventTimes = eventTimesOf(fields.times, localTimeZone());
    if (!eventTimes) return;
    const { submit: markPending, clear } = useDraft.getState();
    markPending(fields.title);
    close();
    await create({
      calendarId: fields.calendarId,
      title: fields.title,
      description: fields.description || undefined,
      location: fields.location || undefined,
      times: eventTimes,
    }).catch(() => undefined);
    clear();
  };

  if (noCalendar) {
    return (
      <div className="w-90 p-4">
        <ConnectCalendarCard onClose={close} />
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
        onClose={close}
      />
    </div>
  );
}

function PlannerPopoverContent({ payload }: { payload: PlannerPopoverPayload }) {
  return (
    <PopoverContent
      side="right"
      align="start"
      showArrow={false}
      initialFocus={(openType) => openType === "keyboard"}
      className="rounded-[20px] p-0"
    >
      {payload.type === PlannerPopoverType.EVENT ? (
        <CalendarEventCard key={payload.event.id} event={payload.event} />
      ) : (
        <NewEventContent times={payload.times} />
      )}
    </PopoverContent>
  );
}

export function PlannerPopover() {
  return (
    <Popover
      handle={plannerPopover}
      onOpenChange={(open, { trigger }) => {
        if (!open || (trigger && trigger.id !== DRAFT_TRIGGER_ID)) useDraft.getState().dismiss();
      }}
    >
      {({ payload }) => payload && <PlannerPopoverContent payload={payload} />}
    </Popover>
  );
}
