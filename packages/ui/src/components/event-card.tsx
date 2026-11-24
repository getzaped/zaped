import { RiCheckLine, RiCloseLine, RiQuestionMark } from "@remixicon/react";
import { DEFAULT_EVENT_COLOR, eventColorStyle } from "@zaped/ui/components/event-block";
import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

function EventCard({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="event-card"
      className={cn("flex flex-col gap-4 text-sm", className)}
      {...props}
    />
  );
}

function EventCardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="event-card-header"
      className={cn("flex items-start gap-2.5 pl-1", className)}
      {...props}
    />
  );
}

function EventCardBar({
  className,
  color = DEFAULT_EVENT_COLOR,
  style,
  ...props
}: ComponentProps<"span"> & { color?: string }) {
  return (
    <span
      data-slot="event-card-bar"
      aria-hidden="true"
      style={{ ...eventColorStyle(color), ...style }}
      className={cn(
        "mx-1.5 mt-1 w-1 shrink-0 self-stretch rounded-xs bg-(--event-color)",
        className,
      )}
      {...props}
    />
  );
}

function EventCardHeading({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="event-card-heading"
      className={cn("min-w-0 flex-1 pt-1", className)}
      {...props}
    />
  );
}

function EventCardTitle({ className, ...props }: ComponentProps<"h3">) {
  return (
    <h3
      data-slot="event-card-title"
      className={cn("flex items-center gap-1.5 text-base font-medium text-foreground", className)}
      {...props}
    />
  );
}

function EventCardTime({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="event-card-time"
      className={cn("mt-0.5 text-sm text-muted-foreground tabular-nums", className)}
      {...props}
    />
  );
}

function EventCardActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="event-card-actions" className={cn("flex shrink-0", className)} {...props} />
  );
}

function EventCardRow({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="event-card-row"
      className={cn(
        "flex gap-2.5 px-1 text-[13px]/5 text-foreground [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-subtle-foreground",
        className,
      )}
      {...props}
    />
  );
}

function EventCardRowContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="event-card-row-content"
      className={cn("min-w-0 flex-1", className)}
      {...props}
    />
  );
}

function EventCardGuests({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="event-card-guests"
      className={cn("mt-3 flex flex-col gap-2.5", className)}
      {...props}
    />
  );
}

function EventCardGuest({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="event-card-guest"
      className={cn("flex items-center gap-2 text-muted-foreground", className)}
      {...props}
    />
  );
}

const rsvp = {
  yes: { label: "Going", Icon: RiCheckLine, className: "bg-green-base text-white" },
  no: { label: "Not going", Icon: RiCloseLine, className: "bg-red-base text-white" },
  maybe: {
    label: "Maybe",
    Icon: RiQuestionMark,
    className: "text-subtle-foreground inset-ring-[1.5px] inset-ring-subtle-foreground",
  },
} as const;

function EventCardRsvp({
  className,
  status,
  ...props
}: ComponentProps<"span"> & { status: keyof typeof rsvp }) {
  const r = rsvp[status];
  return (
    <span
      data-slot="event-card-rsvp"
      data-status={status}
      role="img"
      aria-label={r.label}
      className={cn(
        "ml-auto grid size-3.5 shrink-0 place-items-center rounded-full [&>svg]:size-2.5",
        r.className,
        className,
      )}
      {...props}
    >
      <r.Icon />
    </span>
  );
}

function EventCardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="event-card-footer"
      className={cn(
        "flex items-center justify-between gap-2 border-t border-border pt-3",
        className,
      )}
      {...props}
    />
  );
}

export {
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
};
