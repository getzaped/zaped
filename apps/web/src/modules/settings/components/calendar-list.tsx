import { Badge } from "@zaped/ui/components/badge";
import { Button } from "@zaped/ui/components/button";
import { ChipSwatch } from "@zaped/ui/components/chip";
import { Switch } from "@zaped/ui/components/switch";

import { CalendarAccessRole, WRITABLE_CALENDAR_ROLES } from "@/constants/calendar";

import { CALENDAR_COPY } from "../constants";
import type { CalendarEntry } from "../hooks/use-calendar-choices";
import type { Connection } from "../hooks/use-calendar-connections";

const isWritable = (calendar: CalendarEntry) => WRITABLE_CALENDAR_ROLES.has(calendar.accessRole);

export const listedCalendars = (connection: Connection) =>
  connection.calendars.filter((calendar) => calendar.accessRole !== CalendarAccessRole.FREE_BUSY);

function DefaultControl({
  calendar,
  onMakeDefault,
}: {
  calendar: CalendarEntry;
  onMakeDefault: () => void;
}) {
  if (calendar.isDefault) {
    return <span className="px-2 text-xs text-muted-foreground">{CALENDAR_COPY.DEFAULT}</span>;
  }
  if (!isWritable(calendar)) return null;
  return (
    <Button
      variant="ghost"
      size="xs"
      aria-label={CALENDAR_COPY.SET_DEFAULT_FOR(calendar.name)}
      onClick={onMakeDefault}
      className="text-xs text-muted-foreground opacity-0 group-hover/calendar:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
    >
      {CALENDAR_COPY.SET_DEFAULT}
    </Button>
  );
}

export function CalendarList({
  calendars,
  onVisibleChange,
  onMakeDefault,
}: {
  calendars: CalendarEntry[];
  onVisibleChange: (calendar: CalendarEntry, isVisible: boolean) => void;
  onMakeDefault: (calendar: CalendarEntry) => void;
}) {
  return (
    <ul className="flex flex-col border-t border-border px-3 py-1.5">
      {calendars.map((calendar) => (
        <li key={calendar.id} className="group/calendar flex h-10 items-center gap-3">
          <span className="flex w-8 shrink-0 justify-center">
            <ChipSwatch className="size-2.5" style={{ background: calendar.color }} />
          </span>
          <span className="min-w-0 flex-1 truncate text-sm">{calendar.name}</span>
          {calendar.isPrimary && (
            <Badge color="gray" variant="secondary">
              {CALENDAR_COPY.PRIMARY}
            </Badge>
          )}
          {!isWritable(calendar) && (
            <Badge color="gray" variant="outline">
              {CALENDAR_COPY.READ_ONLY}
            </Badge>
          )}
          <div className="flex shrink-0 items-center gap-2">
            <DefaultControl calendar={calendar} onMakeDefault={() => onMakeDefault(calendar)} />
            <Switch
              aria-label={CALENDAR_COPY.SHOW_CALENDAR(calendar.name)}
              checked={calendar.isVisible}
              onCheckedChange={(isVisible: boolean) => onVisibleChange(calendar, isVisible)}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
