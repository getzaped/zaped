import {
  RiCalendar2Line,
  RiCloseLine,
  RiDeleteBin6Line,
  RiPencilLine,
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
import { Tabs, TabsList, TabsTrigger } from "@zaped/ui/components/tabs";
import { format, isSameDay, parseISO, subDays } from "date-fns";
import { useId, useState, type ReactElement } from "react";

import { CalendarResponseStatus } from "@/constants/calendar";
import type { ClockFormat } from "@/constants/preference";
import { usePreferences } from "@/shared/hooks/use-preferences";

import { CALENDAR_EVENT_COPY, EVENT_CARD_FORMAT } from "../constants";
import { useCalendarEventActions } from "../hooks/use-calendar-event-actions";
import { useEventDisclosure } from "../hooks/use-event-disclosure";
import { formatClock } from "../lib/dates";
import { eventTitle } from "../lib/events";
import { isAllDayEvent, isTimedEvent, type CalendarEvent } from "../types";
import {
  allDayComposerTimes,
  eventTimesOf,
  localTimeZone,
  sameTimes,
  timedComposerTimes,
  type ComposerTimes,
} from "../lib/composer-times";
import { CalendarEventComposer, type ComposerFields } from "./calendar-event-composer";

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

const RSVP_OPTIONS = [
  { value: CalendarResponseStatus.ACCEPTED, label: "Yes" },
  { value: CalendarResponseStatus.DECLINED, label: "No" },
  { value: CalendarResponseStatus.TENTATIVE, label: "Maybe" },
] as const;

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

enum CardMode {
  VIEW = "VIEW",
  EDIT = "EDIT",
  CONFIRM_DELETE = "CONFIRM_DELETE",
}

type EventPatch = Omit<Parameters<ReturnType<typeof useCalendarEventActions>["update"]>[0], "id">;

function composerTimesOf(
  event: CalendarEvent,
  defaults: { dayStartHour: number; blockMinutes: number },
): ComposerTimes {
  if (isTimedEvent(event)) return timedComposerTimes(event.startsAt, event.endsAt);
  if (isAllDayEvent(event)) return allDayComposerTimes(event.startDate, event.endDate, defaults);
  return timedComposerTimes(new Date(), new Date());
}

function CalendarEventEditor({ event, onDone }: { event: CalendarEvent; onDone: () => void }) {
  const { preferences } = usePreferences();
  const { update } = useCalendarEventActions();
  const initial: ComposerFields = {
    title: event.title,
    description: event.description ? plainText(event.description) : "",
    location: event.location ?? "",
    times: composerTimesOf(event, preferences),
  };

  const save = async (fields: ComposerFields) => {
    const times = sameTimes(fields.times, initial.times)
      ? undefined
      : eventTimesOf(fields.times, event.timeZone ?? localTimeZone());
    const patch: EventPatch = {
      title: fields.title !== initial.title ? fields.title : undefined,
      description: fields.description !== initial.description ? fields.description : undefined,
      location: fields.location !== initial.location ? fields.location : undefined,
      times: times ?? undefined,
    };
    if (Object.values(patch).some((value) => value !== undefined)) {
      await update({ id: event.id, ...patch }).catch(() => undefined);
    }
    onDone();
  };

  return (
    <CalendarEventComposer
      initial={initial}
      submitLabel={CALENDAR_EVENT_COPY.SAVE}
      pickCalendar={false}
      onSubmit={save}
      onClose={onDone}
    />
  );
}

function CalendarEventDetails({
  event,
  mode,
  onModeChange,
  onClose,
}: {
  event: CalendarEvent;
  mode: CardMode;
  onModeChange: (mode: CardMode) => void;
  onClose: () => void;
}) {
  const { clockFormat } = usePreferences().preferences;
  const { remove, respond } = useCalendarEventActions();
  const description = event.description ? plainText(event.description) : "";

  return (
    <EventCard>
      <EventCardHeader>
        <EventCardBar color={event.calendarColor} />
        <EventCardHeading>
          <EventCardTitle>{eventTitle(event)}</EventCardTitle>
          <EventCardTime>{whenOf(event, clockFormat)}</EventCardTime>
        </EventCardHeading>
        <EventCardActions>
          {event.isEditable && (
            <>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={CALENDAR_EVENT_COPY.EDIT}
                onClick={() => onModeChange(CardMode.EDIT)}
              >
                <RiPencilLine />
              </Button>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={CALENDAR_EVENT_COPY.DELETE}
                onClick={() => onModeChange(CardMode.CONFIRM_DELETE)}
              >
                <RiDeleteBin6Line />
              </Button>
            </>
          )}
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
          <ChipSwatch className="mr-1.5 inline-block" style={{ background: event.calendarColor }} />
          {event.calendarName}
        </EventCardRowContent>
      </EventCardRow>
      {mode === CardMode.CONFIRM_DELETE ? (
        <EventCardFooter>
          <span className="text-xs text-muted-foreground">
            {CALENDAR_EVENT_COPY.DELETE_CONFIRM}
            {event.attendees.length > 0 && ` ${CALENDAR_EVENT_COPY.DELETE_NOTIFIES}`}
          </span>
          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="xs" onClick={() => onModeChange(CardMode.VIEW)}>
              {CALENDAR_EVENT_COPY.CANCEL}
            </Button>
            <Button
              color="destructive"
              size="xs"
              onClick={() => {
                remove({ id: event.id });
                onClose();
              }}
            >
              {CALENDAR_EVENT_COPY.DELETE}
            </Button>
          </div>
        </EventCardFooter>
      ) : event.canRespond ? (
        <EventCardFooter>
          <span className="text-xs text-muted-foreground">{CALENDAR_EVENT_COPY.GOING}</span>
          <div className="flex items-center gap-1.5">
            <Tabs
              value={event.responseStatus ?? null}
              onValueChange={(value: string) => {
                const choice = RSVP_OPTIONS.find((option) => option.value === value);
                if (choice && choice.value !== event.responseStatus) {
                  respond({ id: event.id, response: choice.value });
                }
              }}
            >
              <TabsList>
                {RSVP_OPTIONS.map((option) => (
                  <TabsTrigger key={option.value} value={option.value}>
                    {option.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            {event.htmlLink && (
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={CALENDAR_EVENT_COPY.OPEN_IN_GOOGLE}
                nativeButton={false}
                render={<a href={event.htmlLink} target="_blank" rel="noreferrer" />}
              >
                <RiExternalLinkLine />
              </Button>
            )}
          </div>
        </EventCardFooter>
      ) : (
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
      )}
    </EventCard>
  );
}

function CalendarEventCard({ event, onClose }: { event: CalendarEvent; onClose: () => void }) {
  const [mode, setMode] = useState(CardMode.VIEW);
  const editing = mode === CardMode.EDIT;

  return (
    <PopoverContent
      side="right"
      align="start"
      showArrow={false}
      className={editing ? "w-120 rounded-[20px] p-0" : "w-90 rounded-[20px] p-5"}
    >
      {editing ? (
        <CalendarEventEditor event={event} onDone={onClose} />
      ) : (
        <CalendarEventDetails event={event} mode={mode} onModeChange={setMode} onClose={onClose} />
      )}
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
  const id = useId();
  const open = useEventDisclosure((state) => state.openId === id);
  const setOpenId = useEventDisclosure((state) => state.setOpenId);
  const setOpen = (next: boolean) => {
    if (next) setOpenId(id);
    else if (useEventDisclosure.getState().openId === id) setOpenId(null);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={trigger} nativeButton={nativeButton} />
      <CalendarEventCard
        key={open ? "open" : "closed"}
        event={event}
        onClose={() => setOpen(false)}
      />
    </Popover>
  );
}
