import {
  RiCalendar2Line,
  RiCloseLine,
  RiExternalLinkLine,
  RiFileTextLine,
  RiGroupLine,
  RiMapPinLine,
  RiVidiconFill,
} from "@remixicon/react";
import { Avatar, AvatarFallback } from "@zaped/ui/components/avatar";
import { Button } from "@zaped/ui/components/button";
import { ChipSwatch } from "@zaped/ui/components/chip";
import {
  EventCard,
  EventCardActions,
  EventCardBar,
  EventCardFooter,
  EventCardGuest,
  EventCardGuests,
  EventCardHeader,
  EventCardHeading,
  EventCardRow,
  EventCardRowContent,
  EventCardRsvp,
  EventCardTime,
  EventCardTitle,
} from "@zaped/ui/components/event-card";
import { Popover, PopoverContent, PopoverTrigger } from "@zaped/ui/components/popover";
import { format, isSameDay, parseISO, subDays } from "date-fns";
import { useState, type ReactElement } from "react";

import { CalendarResponseStatus } from "@/constants/calendar";
import type { ClockFormat } from "@/constants/preference";
import { usePreferences } from "@/shared/hooks/use-preferences";

import { CALENDAR_EVENT_COPY, EVENT_CARD_FORMAT } from "../constants";
import { formatClock } from "../lib/dates";
import { eventTitle } from "../lib/events";
import { isAllDayEvent, isTimedEvent, type CalendarEvent } from "../types";

const RSVP: Partial<Record<string, "yes" | "no" | "maybe">> = {
  [CalendarResponseStatus.ACCEPTED]: "yes",
  [CalendarResponseStatus.DECLINED]: "no",
  [CalendarResponseStatus.TENTATIVE]: "maybe",
};

const RESPONSE_LABEL: Record<string, string> = {
  [CalendarResponseStatus.ACCEPTED]: "Going",
  [CalendarResponseStatus.DECLINED]: "Not going",
  [CalendarResponseStatus.TENTATIVE]: "Maybe",
  [CalendarResponseStatus.NEEDS_ACTION]: "Not answered",
};

const day = (date: Date) => format(date, EVENT_CARD_FORMAT.DAY);

function whenOf(event: CalendarEvent, clock: ClockFormat) {
  if (isTimedEvent(event)) {
    const start = formatClock(event.startsAt, clock);
    const end = formatClock(event.endsAt, clock);
    if (isSameDay(event.startsAt, event.endsAt))
      return `${day(event.startsAt)} · ${start} – ${end}`;
    return `${day(event.startsAt)} ${start} – ${day(event.endsAt)} ${end}`;
  }
  if (isAllDayEvent(event)) {
    const first = parseISO(event.startDate);
    const last = subDays(parseISO(event.endDate), 1);
    return isSameDay(first, last) ? day(first) : `${day(first)} – ${day(last)}`;
  }
  return "";
}

const initialsOf = (label: string) =>
  label
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

const plainText = (html: string) =>
  new DOMParser().parseFromString(html, "text/html").body.textContent?.trim() ?? "";

function Guests({ event }: { event: CalendarEvent }) {
  const { attendees } = event;
  if (attendees.length === 0) return null;
  const yes = attendees.filter((guest) => guest.responseStatus === CalendarResponseStatus.ACCEPTED);
  const maybe = attendees.filter(
    (guest) => guest.responseStatus === CalendarResponseStatus.TENTATIVE,
  );

  return (
    <EventCardRow>
      <RiGroupLine />
      <EventCardRowContent>
        {CALENDAR_EVENT_COPY.GUESTS(attendees.length, yes.length, maybe.length)}
        <EventCardGuests>
          {attendees.map((guest) => {
            const label = guest.name ?? guest.email;
            const status = RSVP[guest.responseStatus];
            return (
              <EventCardGuest key={guest.email}>
                <Avatar size="xs">
                  <AvatarFallback>{initialsOf(label)}</AvatarFallback>
                </Avatar>
                <span className="min-w-0 truncate">
                  {label}
                  {guest.isOrganizer && (
                    <span className="text-subtle-foreground">
                      {" "}
                      · {CALENDAR_EVENT_COPY.ORGANIZER}
                    </span>
                  )}
                </span>
                {status && <EventCardRsvp status={status} />}
              </EventCardGuest>
            );
          })}
        </EventCardGuests>
      </EventCardRowContent>
    </EventCardRow>
  );
}

function CalendarEventCard({ event, onClose }: { event: CalendarEvent; onClose: () => void }) {
  const { clockFormat } = usePreferences().preferences;
  const description = event.description ? plainText(event.description) : "";

  return (
    <PopoverContent
      side="right"
      align="start"
      showArrow={false}
      className="w-90 rounded-[20px] p-5"
    >
      <EventCard>
        <EventCardHeader>
          <EventCardBar color={event.calendarColor} />
          <EventCardHeading>
            <EventCardTitle>{eventTitle(event)}</EventCardTitle>
            <EventCardTime>{whenOf(event, clockFormat)}</EventCardTime>
          </EventCardHeading>
          <EventCardActions>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={CALENDAR_EVENT_COPY.CLOSE}
              onClick={onClose}
            >
              <RiCloseLine />
            </Button>
          </EventCardActions>
        </EventCardHeader>
        {event.conferenceUrl && (
          <Button
            size="sm"
            className="w-full"
            nativeButton={false}
            render={<a href={event.conferenceUrl} target="_blank" rel="noreferrer" />}
          >
            <RiVidiconFill />
            {CALENDAR_EVENT_COPY.JOIN}
          </Button>
        )}
        {event.location && (
          <EventCardRow>
            <RiMapPinLine />
            <EventCardRowContent className="break-words">{event.location}</EventCardRowContent>
          </EventCardRow>
        )}
        <Guests event={event} />
        {description && (
          <EventCardRow>
            <RiFileTextLine />
            <EventCardRowContent className="line-clamp-6 whitespace-pre-line text-muted-foreground">
              {description}
            </EventCardRowContent>
          </EventCardRow>
        )}
        <EventCardRow>
          <RiCalendar2Line />
          <EventCardRowContent>
            <ChipSwatch
              className="mr-1.5 inline-block"
              style={{ background: event.calendarColor }}
            />
            {event.calendarName}
          </EventCardRowContent>
        </EventCardRow>
        <EventCardFooter>
          <span className="text-xs text-muted-foreground">
            {event.responseStatus &&
              `${CALENDAR_EVENT_COPY.YOUR_RESPONSE}: ${RESPONSE_LABEL[event.responseStatus] ?? ""}`}
          </span>
          {event.htmlLink && (
            <Button
              variant="outline"
              size="xs"
              nativeButton={false}
              render={<a href={event.htmlLink} target="_blank" rel="noreferrer" />}
            >
              <RiExternalLinkLine />
              {CALENDAR_EVENT_COPY.OPEN_IN_GOOGLE}
            </Button>
          )}
        </EventCardFooter>
      </EventCard>
    </PopoverContent>
  );
}

export function CalendarEventPopover({
  event,
  trigger,
  nativeButton = true,
}: {
  event: CalendarEvent;
  trigger: ReactElement;
  nativeButton?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={trigger} nativeButton={nativeButton} />
      <CalendarEventCard event={event} onClose={() => setOpen(false)} />
    </Popover>
  );
}
