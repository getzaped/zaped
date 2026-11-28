import { RiArrowDownSLine, RiMapPinLine, RiTimeLine } from "@remixicon/react";
import { useQuery } from "@tanstack/react-query";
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
  EventComposerValue,
} from "@zaped/ui/components/event-composer";
import { Kbd } from "@zaped/ui/components/kbd";
import { useState, type FormEvent } from "react";

import { WRITABLE_CALENDAR_ROLES } from "@/constants/calendar";
import { orpc } from "@/shared/lib/orpc";

import { CALENDAR_EVENT_COPY } from "../constants";

export type ComposerFields = {
  title: string;
  description: string;
  location: string;
  isAllDay: boolean;
  calendarId?: string;
};

type WritableGroup = {
  id: string;
  email: string;
  calendars: { id: string; name: string; color: string; isDefault: boolean }[];
};

function useWritableCalendars(): WritableGroup[] {
  const { data: connections = [] } = useQuery(orpc.calendar.getConnections.queryOptions());
  return connections
    .map((connection) => ({
      id: connection.id,
      email: connection.email,
      calendars: connection.calendars.filter((calendar) =>
        WRITABLE_CALENDAR_ROLES.has(calendar.accessRole),
      ),
    }))
    .filter((group) => group.calendars.length > 0);
}

function CalendarPicker({
  value,
  onChange,
}: {
  value: string | undefined;
  onChange: (calendarId: string) => void;
}) {
  const groups = useWritableCalendars();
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

export function CalendarEventComposer({
  initial,
  when,
  submitLabel,
  pickCalendar,
  onSubmit,
}: {
  initial: ComposerFields;
  when: { timed: string; allDay: string };
  submitLabel: string;
  pickCalendar: boolean;
  onSubmit: (fields: ComposerFields) => void;
}) {
  const [fields, setFields] = useState(initial);
  const set = (patch: Partial<ComposerFields>) =>
    setFields((current) => ({ ...current, ...patch }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!fields.title.trim()) return;
    onSubmit({ ...fields, title: fields.title.trim() });
  };

  return (
    <EventComposer onSubmit={submit} className="w-full">
      <EventComposerHeader>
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
        <EventComposerValue>{fields.isAllDay ? when.allDay : when.timed}</EventComposerValue>
        <EventComposerOption>
          <Checkbox
            checked={fields.isAllDay}
            onCheckedChange={(isAllDay: boolean) => set({ isAllDay })}
          />
          {CALENDAR_EVENT_COPY.ALL_DAY_OPTION}
        </EventComposerOption>
      </EventComposerRow>
      <EventComposerFooter>
        {pickCalendar && (
          <CalendarPicker
            value={fields.calendarId}
            onChange={(calendarId) => set({ calendarId })}
          />
        )}
        <Button size="xs" type="submit" className="ml-auto" disabled={!fields.title.trim()}>
          {submitLabel}
          <Kbd>⏎</Kbd>
        </Button>
      </EventComposerFooter>
    </EventComposer>
  );
}
