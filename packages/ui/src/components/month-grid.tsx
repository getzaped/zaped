import { DEFAULT_EVENT_COLOR, eventColorStyle } from "@zaped/ui/components/event-block";
import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

function MonthGrid({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="month-grid"
      className={cn("flex min-h-0 flex-col bg-background", className)}
      {...props}
    />
  );
}

function MonthGridWeekdays({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="month-grid-weekdays"
      className={cn("grid shrink-0 grid-cols-7 border-b border-border", className)}
      {...props}
    />
  );
}

function MonthGridWeekday({
  className,
  weekend = false,
  ...props
}: ComponentProps<"div"> & { weekend?: boolean }) {
  return (
    <div
      data-slot="month-grid-weekday"
      data-weekend={weekend || undefined}
      className={cn(
        "flex h-9 items-center px-3 text-2xs font-medium text-muted-foreground data-weekend:text-subtle-foreground",
        className,
      )}
      {...props}
    />
  );
}

function MonthGridBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="month-grid-body"
      className={cn("grid min-h-0 flex-1 auto-rows-fr grid-cols-7", className)}
      {...props}
    />
  );
}

function MonthGridDay({
  className,
  outside = false,
  today = false,
  weekend = false,
  target = false,
  ...props
}: ComponentProps<"div"> & {
  outside?: boolean;
  today?: boolean;
  weekend?: boolean;
  target?: boolean;
}) {
  return (
    <div
      data-slot="month-grid-day"
      data-outside={outside || undefined}
      data-today={today || undefined}
      data-weekend={weekend || undefined}
      data-target={target || undefined}
      className={cn(
        "group/month-day flex min-h-0 min-w-0 flex-col gap-0.5 overflow-hidden border-b border-l border-border p-1 nth-[7n+1]:border-l-0 data-weekend:bg-muted data-target:bg-[color:color-mix(in_srgb,var(--brand)_8%,var(--background))] data-target:inset-ring-2 data-target:inset-ring-brand",
        className,
      )}
      {...props}
    />
  );
}

function MonthGridDate({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="month-grid-date"
      className={cn(
        "grid h-6 min-w-6 shrink-0 place-items-center self-start rounded-md px-1 text-xs font-medium text-foreground tabular-nums outline-none transition-colors duration-200 ease-out hover:bg-[color:color-mix(in_srgb,var(--foreground)_8%,transparent)] focus-visible:shadow-focus group-data-outside/month-day:text-disabled-foreground group-data-today/month-day:bg-brand group-data-today/month-day:text-white",
        className,
      )}
      {...props}
    />
  );
}

function MonthGridEvent({
  className,
  color = DEFAULT_EVENT_COLOR,
  done = false,
  dragging = false,
  style,
  children,
  ...props
}: ComponentProps<"button"> & { color?: string; done?: boolean; dragging?: boolean }) {
  return (
    <button
      type="button"
      data-slot="month-grid-event"
      data-done={done || undefined}
      data-dragging={dragging || undefined}
      style={{ ...eventColorStyle(color), ...style }}
      className={cn(
        "group/month-event flex h-5.5 w-full min-w-0 shrink-0 items-center gap-1.5 rounded-md px-1.5 text-left text-xs text-foreground outline-none transition duration-200 ease-out hover:bg-[color:color-mix(in_srgb,var(--event-color)_14%,transparent)] focus-visible:shadow-focus data-done:text-subtle-foreground data-dragging:opacity-35",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        data-slot="month-grid-event-dot"
        className="size-1.5 shrink-0 rounded-full bg-(--event-color) group-data-done/month-event:opacity-50"
      />
      {children}
    </button>
  );
}

function MonthGridEventTime({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="month-grid-event-time"
      className={cn("shrink-0 text-muted-foreground tabular-nums", className)}
      {...props}
    />
  );
}

function MonthGridEventTitle({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="month-grid-event-title"
      className={cn(
        "min-w-0 truncate font-medium decoration-disabled-foreground group-data-done/month-event:line-through",
        className,
      )}
      {...props}
    />
  );
}

function MonthGridMore({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="month-grid-more"
      className={cn(
        "h-5 shrink-0 self-start rounded-md px-1.5 text-xs font-medium text-muted-foreground outline-none transition-colors duration-200 ease-out hover:text-foreground focus-visible:shadow-focus",
        className,
      )}
      {...props}
    />
  );
}

export {
  MonthGrid,
  MonthGridBody,
  MonthGridDate,
  MonthGridDay,
  MonthGridEvent,
  MonthGridEventTime,
  MonthGridEventTitle,
  MonthGridMore,
  MonthGridWeekday,
  MonthGridWeekdays,
};
