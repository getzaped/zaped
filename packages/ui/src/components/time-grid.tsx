import { DEFAULT_EVENT_COLOR, eventColorStyle, eventTint } from "@zaped/ui/components/event-block";
import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps, CSSProperties } from "react";

const HOURS = 24;

const columns = {
  1: "[--cols:1]",
  3: "[--cols:3]",
  7: "[--cols:7]",
} as const;

const grid = "grid grid-cols-[var(--gutter)_repeat(var(--cols),minmax(0,1fr))]";

const MIN_EVENT_MINUTES = 15;

const LANE_INSET = { LEFT_PX: 3, RIGHT_PX: 4, GAP_PX: 2 } as const;

type TimeGridLane = { lane: number; lanes: number };

type TimeGridItem = { id: string; start: number; end: number };

function laneStyle({ lane, lanes }: TimeGridLane): CSSProperties {
  if (lanes <= 1) return {};
  const track = `(100% - ${LANE_INSET.LEFT_PX + LANE_INSET.RIGHT_PX}px)`;
  return {
    left: `calc(${LANE_INSET.LEFT_PX}px + ${track} * ${lane} / ${lanes})`,
    width: `calc(${track} / ${lanes} - ${LANE_INSET.GAP_PX}px)`,
    right: "auto",
  };
}

function timeGridSlot(start: number, end: number, lane?: TimeGridLane): CSSProperties {
  return {
    top: `calc(var(--hour) * ${start} / 60)`,
    height: `calc(var(--hour) * ${Math.max(end - start, MIN_EVENT_MINUTES)} / 60)`,
    ...(lane ? laneStyle(lane) : {}),
  };
}

function layoutDay(items: TimeGridItem[]) {
  const layout = new Map<string, TimeGridLane>();
  const sorted = items.toSorted((a, b) => a.start - b.start || b.end - a.end);
  let cluster: { id: string; lane: number }[] = [];
  let laneEnds: number[] = [];
  let clusterEnd = -Infinity;

  const close = () => {
    for (const { id, lane } of cluster) layout.set(id, { lane, lanes: laneEnds.length });
    cluster = [];
    laneEnds = [];
  };

  for (const item of sorted) {
    const end = Math.max(item.end, item.start + MIN_EVENT_MINUTES);
    if (item.start >= clusterEnd) close();
    let lane = laneEnds.findIndex((laneEnd) => laneEnd <= item.start);
    if (lane < 0) lane = laneEnds.push(end) - 1;
    else laneEnds[lane] = end;
    cluster.push({ id: item.id, lane });
    clusterEnd = Math.max(clusterEnd, end);
  }
  close();
  return layout;
}

const at = (minutes: number): CSSProperties => ({ top: `calc(var(--hour) * ${minutes} / 60)` });

function TimeGrid({
  className,
  days = 7,
  size = "default",
  ...props
}: ComponentProps<"div"> & { days?: keyof typeof columns; size?: "default" | "lg" }) {
  return (
    <div
      data-slot="time-grid"
      data-size={size}
      className={cn(
        "group/time-grid relative min-h-0 overflow-y-auto bg-background text-sm [--gutter:56px] [--hour:48px] data-[size=lg]:[--gutter:44px] data-[size=lg]:[--hour:64px]",
        columns[days],
        className,
      )}
      {...props}
    />
  );
}

function TimeGridHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="time-grid-header"
      className={cn("sticky top-0 z-10 border-b border-border bg-background", className)}
      {...props}
    />
  );
}

function TimeGridDays({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="time-grid-days" className={cn(grid, className)} {...props} />;
}

function TimeGridTimezone({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="time-grid-timezone"
      className={cn(
        "flex h-14 items-end justify-end pr-2 pb-1.5 text-2xs text-subtle-foreground group-data-[size=lg]/time-grid:h-13",
        className,
      )}
      {...props}
    />
  );
}

function TimeGridDay({
  className,
  weekday,
  date,
  today = false,
  weekend = false,
  ...props
}: ComponentProps<"div"> & {
  weekday: string;
  date: string | number;
  today?: boolean;
  weekend?: boolean;
}) {
  return (
    <div
      data-slot="time-grid-day"
      data-today={today || undefined}
      data-weekend={weekend || undefined}
      className={cn(
        "group/day flex h-14 flex-col items-center justify-center gap-0.5 border-l border-border group-data-[size=lg]/time-grid:h-13 group-data-[size=lg]/time-grid:border-l-0",
        className,
      )}
      {...props}
    >
      <span className="text-2xs font-medium text-muted-foreground group-data-today/day:text-brand group-data-weekend/day:text-subtle-foreground">
        {weekday}
      </span>
      <span className="grid size-7 place-items-center rounded-md font-medium group-data-[size=lg]/time-grid:size-7.5 group-data-[size=lg]/time-grid:rounded-full text-foreground tabular-nums group-data-today/day:bg-brand group-data-today/day:text-white group-data-weekend/day:text-subtle-foreground">
        {date}
      </span>
    </div>
  );
}

function TimeGridAllDay({
  className,
  label = "all-day",
  children,
  ...props
}: ComponentProps<"div"> & { label?: string }) {
  return (
    <div
      data-slot="time-grid-all-day"
      className={cn(grid, "gap-y-0.5 border-t border-border py-1", className)}
      {...props}
    >
      <span className="row-span-2 self-center pr-2 text-right text-[11px] text-subtle-foreground">
        {label}
      </span>
      {children}
    </div>
  );
}

function TimeGridAllDayChip({
  className,
  color = DEFAULT_EVENT_COLOR,
  day,
  span = 1,
  ...props
}: ComponentProps<"div"> & { color?: string; day: number; span?: number }) {
  return (
    <div
      data-slot="time-grid-all-day-chip"
      style={{ ...eventColorStyle(color), gridColumn: `${day + 2} / span ${span}` }}
      className={cn(
        "mx-1 flex h-5.5 items-center truncate rounded-md px-2 text-xs font-medium",
        eventTint,
        className,
      )}
      {...props}
    />
  );
}

function TimeGridBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="time-grid-body"
      className={cn(grid, "relative isolate h-[calc(var(--hour)*24)]", className)}
      {...props}
    />
  );
}

function TimeGridGutter({
  className,
  format = (h) => `${String(h).padStart(2, "0")}:00`,
  now,
  marks = [],
  ...props
}: ComponentProps<"div"> & {
  format?: (hour: number) => string;
  now?: { minutes: number; label: string };
  marks?: { minutes: number; label: string }[];
}) {
  const near = (minutes: number) =>
    [...marks, ...(now ? [now] : [])].some((m) => Math.abs(m.minutes - minutes) < 20);

  return (
    <div data-slot="time-grid-gutter" className={cn("relative", className)} {...props}>
      {Array.from({ length: HOURS - 1 }, (_, i) => i + 1).map((hour) => (
        <span
          key={hour}
          style={at(hour * 60)}
          data-hidden={near(hour * 60) || undefined}
          className="absolute right-2 -translate-y-1/2 text-[11px] whitespace-nowrap text-subtle-foreground tabular-nums data-hidden:opacity-0 group-data-[size=lg]/time-grid:right-1.5"
        >
          {format(hour)}
        </span>
      ))}
      {marks.map((m) => (
        <span
          key={m.minutes}
          style={at(m.minutes)}
          className="absolute right-2 z-4 -translate-y-1/2 text-[11px] font-semibold whitespace-nowrap text-foreground tabular-nums"
        >
          {m.label}
        </span>
      ))}
      {now && (
        <span
          style={at(now.minutes)}
          className="absolute right-1 z-7 -translate-y-1/2 rounded-[4px] bg-red-base px-1.5 py-px text-[11px] font-semibold whitespace-nowrap text-white tabular-nums"
        >
          {now.label}
        </span>
      )}
    </div>
  );
}

function TimeGridColumn({
  className,
  weekend = false,
  ...props
}: ComponentProps<"div"> & { weekend?: boolean }) {
  return (
    <div
      data-slot="time-grid-column"
      data-weekend={weekend || undefined}
      className={cn(
        "relative border-l border-border bg-[image:linear-gradient(var(--border)_1px,transparent_1px)] bg-size-[100%_var(--hour)] data-weekend:bg-muted",
        className,
      )}
      {...props}
    />
  );
}

function TimeGridNow({
  className,
  minutes,
  ...props
}: ComponentProps<"div"> & { minutes: number }) {
  return (
    <div
      data-slot="time-grid-now"
      aria-hidden="true"
      style={at(minutes)}
      className={cn(
        "pointer-events-none absolute right-0 left-(--gutter) z-6 h-0 -translate-y-px border-t-2 border-red-base",
        className,
      )}
      {...props}
    />
  );
}

function TimeGridDrop({
  className,
  start,
  end,
  clash,
  ...props
}: ComponentProps<"div"> & { start: number; end: number; clash?: string }) {
  return (
    <div
      data-slot="time-grid-drop"
      data-clash={clash || undefined}
      aria-hidden="true"
      style={timeGridSlot(start, end)}
      className={cn(
        "pointer-events-none absolute right-1 left-0.75 z-4 flex items-center justify-end rounded-md pr-2 inset-ring-2 inset-ring-foreground data-clash:inset-ring-orange-base",
        className,
      )}
      {...props}
    >
      {clash && (
        <span className="text-[10px] font-medium whitespace-nowrap text-orange-base">
          overlaps {clash}
        </span>
      )}
    </div>
  );
}

export {
  TimeGrid,
  TimeGridAllDay,
  TimeGridAllDayChip,
  TimeGridBody,
  TimeGridColumn,
  TimeGridDay,
  TimeGridDays,
  TimeGridDrop,
  TimeGridGutter,
  TimeGridHeader,
  TimeGridNow,
  TimeGridTimezone,
  layoutDay,
  timeGridSlot,
  type TimeGridItem,
  type TimeGridLane,
};
