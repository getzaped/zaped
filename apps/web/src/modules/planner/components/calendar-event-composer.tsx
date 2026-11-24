import { useForm } from "@tanstack/react-form";
import { RiArrowDownSLine, RiCloseLine, RiMapPinLine, RiTimeLine } from "@remixicon/react";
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
import { type FormEvent } from "react";
import { z } from "zod";

import { CALENDAR_EVENT_COPY } from "../constants";
import { useWritableCalendars, type WritableGroup } from "../hooks/use-writable-calendars";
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
            size="xs"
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
        <RiArrowDownSLine data-icon="inline-end" />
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

const composerSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string(),
  location: z.string(),
  times: z.custom<ComposerTimes>(
    (times) => eventTimesOf(times as ComposerTimes, localTimeZone()) !== null,
  ),
  calendarId: z.string().optional(),
});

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
  const writable = useWritableCalendars();
  const form = useForm({
    defaultValues: initial,
    validators: { onMount: composerSchema, onChange: composerSchema },
    onSubmit: ({ value }) => onSubmit({ ...value, title: value.title.trim() }),
  });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();
    void form.handleSubmit();
  };

  return (
    <EventComposer onSubmit={submit} className="w-full">
      <EventComposerHeader className="flex items-start gap-2">
        <div className="min-w-0 flex-1 pt-1">
          <form.Field name="title">
            {(field) => (
              <EventComposerTitle
                autoFocus
                value={field.state.value}
                placeholder={CALENDAR_EVENT_COPY.TITLE_PLACEHOLDER}
                aria-label={CALENDAR_EVENT_COPY.TITLE_PLACEHOLDER}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            )}
          </form.Field>
          <form.Field name="description">
            {(field) => (
              <EventComposerDescription
                value={field.state.value}
                placeholder={CALENDAR_EVENT_COPY.DESCRIPTION_PLACEHOLDER}
                aria-label={CALENDAR_EVENT_COPY.DESCRIPTION_PLACEHOLDER}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            )}
          </form.Field>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={CALENDAR_EVENT_COPY.CLOSE}
          onClick={onClose}
        >
          <RiCloseLine />
        </Button>
      </EventComposerHeader>
      <EventComposerRow>
        <RiMapPinLine />
        <form.Field name="location">
          {(field) => (
            <EventComposerInput
              value={field.state.value}
              placeholder={CALENDAR_EVENT_COPY.LOCATION_PLACEHOLDER}
              aria-label={CALENDAR_EVENT_COPY.LOCATION_PLACEHOLDER}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
            />
          )}
        </form.Field>
      </EventComposerRow>
      <form.Field name="times">
        {(field) => (
          <EventComposerRow>
            <RiTimeLine />
            <TimeFields times={field.state.value} onChange={field.handleChange} />
            <EventComposerOption>
              <Checkbox
                checked={field.state.value.isAllDay}
                onCheckedChange={(isAllDay: boolean) =>
                  field.handleChange({ ...field.state.value, isAllDay })
                }
              />
              {CALENDAR_EVENT_COPY.ALL_DAY_OPTION}
            </EventComposerOption>
          </EventComposerRow>
        )}
      </form.Field>
      <EventComposerFooter>
        {pickCalendar && (
          <form.Field name="calendarId">
            {(field) => (
              <CalendarPicker
                groups={writable.groups}
                value={field.state.value}
                onChange={field.handleChange}
              />
            )}
          </form.Field>
        )}
        <form.Subscribe selector={(state) => state.canSubmit}>
          {(canSubmit) => (
            <Button size="xs" type="submit" className="ml-auto pr-[5px]" disabled={!canSubmit}>
              {submitLabel}
              <Kbd className="rounded-[3px]">⏎</Kbd>
            </Button>
          )}
        </form.Subscribe>
      </EventComposerFooter>
    </EventComposer>
  );
}
