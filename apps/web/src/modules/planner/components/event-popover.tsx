import { Popover, PopoverContent } from "@zaped/ui/components/popover";

import { useDraft } from "../hooks/use-draft";
import { eventPopover } from "../lib/event-popover";
import { CalendarEventCard } from "./calendar-event-card";

export function EventPopover() {
  return (
    <Popover
      handle={eventPopover}
      onOpenChange={(open) => {
        if (open) useDraft.getState().clear();
      }}
    >
      {({ payload: event }) =>
        event && (
          <PopoverContent
            side="right"
            align="start"
            showArrow={false}
            initialFocus={(openType) => openType === "keyboard"}
            className="p-0"
          >
            <CalendarEventCard key={event.id} event={event} />
          </PopoverContent>
        )
      }
    </Popover>
  );
}
