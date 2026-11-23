import { RiArrowDownSLine, RiCloseLine, RiMapPinLine, RiTimeLine } from "@remixicon/react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Button } from "@zaped/ui/components/button";
import { Checkbox } from "@zaped/ui/components/checkbox";
import { ChipSwatch } from "@zaped/ui/components/chip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@zaped/ui/components/dropdown-menu";
import {
  EventComposer,
  EventComposerDescription,
  EventComposerFooter,
  EventComposerHeader,
  EventComposerInput,
  EventComposerOption,
  EventComposerRow,
  EventComposerTitle,
} from "@zaped/ui/components/event-composer";
import { Kbd } from "@zaped/ui/components/kbd";
import { useState, type FormEvent } from "react";

import { WRITABLE_CALENDAR_ROLES } from "@/constants/calendar";
import { orpc } from "@/shared/lib/orpc";

import { CALENDAR_EVENT_COPY, INTEGRATIONS_PATH } from "../constants";
import {
  eventTimesOf,
  localTimeZone,
  withDate,
  withStartTime,
  type ComposerTimes,
} from "../lib/composer-times";

export type ComposerFields = {
  title: string;
  description: string;
  location: string;
  times: ComposerTimes;
  calendarId?: string;
};

const TIME_INPUT = "w-auto flex-none tabular-nums";

type WritableGroup = {
  id: string;
  email: string;
  calendars: { id: string; name: string; color: string; isDefault: boolean }[];
};

function useWritableCalendars() {
  const { data: connections = [], isPending } = useQuery(
    orpc.calendar.getConnections.queryOptions(),
  );
  const groups: WritableGroup[] = connections
    .map((connection) => ({
      id: connection.id,
      email: connection.email,
      calendars: connection.calendars.filter((calendar) =>
        WRITABLE_CALENDAR_ROLES.has(calendar.accessRole),
      ),
    }))
    .filter((group) => group.calendars.length > 0);
  return { groups, isPending };
}

function ConnectCalendarPrompt() {
  return (
    <div className="flex min-w-0 items-center gap-2 px-2 text-muted-foreground">
      <span className="truncate">{CALENDAR_EVENT_COPY.NO_CALENDAR_CONNECTED}</span>
      <Button
        variant="outline"
        size="xs"
        nativeButton={false}
        render={<Link to={INTEGRATIONS_PATH} />}
      >
        {CALENDAR_EVENT_COPY.CONNECT_CALENDAR}
      </Button>
    </div>
  );
}

function CalendarPicker({
  groups,
  value,
  onChange,
}: {
  groups: WritableGroup[];
  value: string | undefined;
  onChange: (calendarId: string) => void;
}) {
  const choices = groups.flatMap((group) => group.calendars);
  const current =
    choices.find((calendar) => calendar.id === value) ??
    choices.find((calendar) => calendar.isDefault);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            aria-label={CALENDAR_EVENT_COPY.CALENDAR_LABEL}
            disabled={choices.length === 0}
          />
        }
      >
        {current && (
          <ChipSwatch className="size-2.5 rounded-full" style={{ background: current.color }} />
        )}
        <span className="max-w-40 truncate">
          {current?.name ?? CALENDAR_EVENT_COPY.NO_CALENDAR}
        </span>
        <RiArrowDownSLine />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuRadioGroup
          value={current?.id ?? ""}
          onValueChange={(id) => onChange(String(id))}
        >
          {groups.map((group) => (
            <DropdownMenuGroup key={group.id}>
              <DropdownMenuLabel>{group.email}</DropdownMenuLabel>
              {group.calendars.map((calendar) => (
                <DropdownMenuRadioItem key={calendar.id} value={calendar.id}>
                  <ChipSwatch style={{ background: calendar.color }} />
                  {calendar.name}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuGroup>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function TimeFields({
  times,
  onChange,
}: {
  times: ComposerTimes;
  onChange: (times: ComposerTimes) => void;
}) {
  return (
    <>
      <EventComposerInput
        type="date"
        className={TIME_INPUT}
        aria-label={CALENDAR_EVENT_COPY.START_DATE}
        value={times.date}
        onChange={(event) => onChange(withDate(times, event.target.value))}
      />
      {times.isAllDay ? (
        <>
          <span className="text-subtle-foreground">–</span>
          <EventComposerInput
            type="date"
            className={TIME_INPUT}
            aria-label={CALENDAR_EVENT_COPY.END_DATE}
            min={times.date}
            value={times.endDate}
            onChange={(event) => onChange({ ...times, endDate: event.target.value })}
          />
        </>
      ) : (
        <>
          <EventComposerInput
            type="time"
            className={TIME_INPUT}
            aria-label={CALENDAR_EVENT_COPY.START_TIME}
            value={times.startTime}
            onChange={(event) => onChange(withStartTime(times, event.target.value))}
          />
          <span className="text-subtle-foreground">–</span>
          <EventComposerInput
            type="time"
            className={TIME_INPUT}
            aria-label={CALENDAR_EVENT_COPY.END_TIME}
            value={times.endTime}
            onChange={(event) => onChange({ ...times, endTime: event.target.value })}
          />
        </>
      )}
    </>
  );
}

export function CalendarEventComposer({
  initial,
  submitLabel,
  pickCalendar,
  onSubmit,
  onClose,
}: {
  initial: ComposerFields;
  submitLabel: string;
  pickCalendar: boolean;
  onSubmit: (fields: ComposerFields) => void;
  onClose: () => void;
}) {
  const [fields, setFields] = useState(initial);
  const set = (patch: Partial<ComposerFields>) =>
    setFields((current) => ({ ...current, ...patch }));
  const writable = useWritableCalendars();
  const noCalendar = pickCalendar && !writable.isPending && writable.groups.length === 0;

  const valid =
    !noCalendar &&
    Boolean(fields.title.trim()) &&
    eventTimesOf(fields.times, localTimeZone()) !== null;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!valid) return;
    onSubmit({ ...fields, title: fields.title.trim() });
  };

  return (
    <EventComposer onSubmit={submit} className="w-full">
      <EventComposerHeader className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <EventComposerTitle
            autoFocus
            value={fields.title}
            placeholder={CALENDAR_EVENT_COPY.TITLE_PLACEHOLDER}
            aria-label={CALENDAR_EVENT_COPY.TITLE_PLACEHOLDER}
            onChange={(event) => set({ title: event.target.value })}
          />
          <EventComposerDescription
            value={fields.description}
            placeholder={CALENDAR_EVENT_COPY.DESCRIPTION_PLACEHOLDER}
            aria-label={CALENDAR_EVENT_COPY.DESCRIPTION_PLACEHOLDER}
            onChange={(event) => set({ description: event.target.value })}
          />
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="-mt-0.5 -mr-1.5"
          aria-label={CALENDAR_EVENT_COPY.CLOSE}
          onClick={onClose}
        >
          <RiCloseLine />
        </Button>
      </EventComposerHeader>
      <EventComposerRow>
        <RiMapPinLine />
        <EventComposerInput
          value={fields.location}
          placeholder={CALENDAR_EVENT_COPY.LOCATION_PLACEHOLDER}
          aria-label={CALENDAR_EVENT_COPY.LOCATION_PLACEHOLDER}
          onChange={(event) => set({ location: event.target.value })}
        />
      </EventComposerRow>
      <EventComposerRow>
        <RiTimeLine />
        <TimeFields times={fields.times} onChange={(times) => set({ times })} />
        <EventComposerOption>
          <Checkbox
            checked={fields.times.isAllDay}
            onCheckedChange={(isAllDay: boolean) => set({ times: { ...fields.times, isAllDay } })}
          />
          {CALENDAR_EVENT_COPY.ALL_DAY_OPTION}
        </EventComposerOption>
      </EventComposerRow>
      <EventComposerFooter>
        {noCalendar && <ConnectCalendarPrompt />}
        {pickCalendar && !noCalendar && (
          <CalendarPicker
            groups={writable.groups}
            value={fields.calendarId}
            onChange={(calendarId) => set({ calendarId })}
          />
        )}
        <Button size="xs" type="submit" className="ml-auto" disabled={!valid}>
          {submitLabel}
          <Kbd>⏎</Kbd>
        </Button>
      </EventComposerFooter>
    </EventComposer>
  );
}
