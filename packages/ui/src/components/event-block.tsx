import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@zaped/ui/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

const tones = {
  gray: "bg-gray-lighter text-gray-dark [--event-bar:var(--color-gray-500)]",
  blue: "bg-blue-lighter text-blue-dark [--event-bar:var(--color-blue-500)]",
  orange: "bg-orange-lighter text-orange-dark [--event-bar:var(--color-orange-500)]",
  red: "bg-red-lighter text-red-dark [--event-bar:var(--color-red-500)]",
  green: "bg-green-lighter text-green-dark [--event-bar:var(--color-green-500)]",
  yellow: "bg-yellow-lighter text-yellow-dark [--event-bar:var(--color-yellow-500)]",
  purple: "bg-purple-lighter text-purple-dark [--event-bar:var(--color-purple-500)]",
  sky: "bg-sky-lighter text-sky-dark [--event-bar:var(--color-sky-500)]",
  pink: "bg-pink-lighter text-pink-dark [--event-bar:var(--color-pink-500)]",
  teal: "bg-teal-lighter text-teal-dark [--event-bar:var(--color-teal-500)]",
} as const;

type EventColor = keyof typeof tones;

const eventBlockVariants = cva(
  [
    "group/event absolute right-1 left-0.75 flex flex-col justify-start overflow-hidden rounded-md py-1 pr-1.5 pl-2.75 text-left outline-none transition-shadow duration-200 ease-out group-data-[size=lg]/time-grid:right-0.75 group-data-[size=lg]/time-grid:rounded-10 group-data-[size=lg]/time-grid:py-1.5",
    "before:absolute before:inset-y-0.75 group-data-[size=lg]/time-grid:before:inset-y-1 before:left-0.75 before:w-0.75 before:rounded-xs before:bg-(--event-bar)",
    "focus-visible:shadow-focus",
  ],
  {
    variants: {
      variant: {
        default: "cursor-pointer hover:z-2 hover:shadow-md",
        task: "cursor-pointer bg-background text-foreground shadow-xs inset-ring inset-ring-border hover:z-2 hover:shadow-md",
        peer: "left-1/2 z-1 cursor-default bg-[image:repeating-linear-gradient(-45deg,color-mix(in_srgb,var(--event-bar)_14%,transparent)_0_5px,transparent_5px_10px)] bg-[color:color-mix(in_srgb,var(--background)_85%,transparent)] text-muted-foreground inset-ring inset-ring-[color-mix(in_srgb,var(--event-bar)_45%,transparent)]",
        draft:
          "cursor-pointer bg-[image:repeating-linear-gradient(-45deg,var(--purple-lighter)_0_6px,transparent_6px_12px)] bg-background text-purple-dark outline-[1.5px] -outline-offset-[1.5px] outline-purple-500 outline-dashed [--event-bar:var(--color-purple-500)]",
      },
      size: {
        default: "",
        short: "flex-row items-center justify-start gap-1.5 py-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function EventBlock({
  className,
  color = "blue",
  variant = "default",
  size = "default",
  past = false,
  picked = false,
  pending = false,
  render,
  ...props
}: useRender.ComponentProps<"button"> &
  VariantProps<typeof eventBlockVariants> & {
    color?: EventColor;
    past?: boolean;
    picked?: boolean;
    pending?: boolean;
  }) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          variant !== "draft" && tones[color],
          eventBlockVariants({ variant, size }),
          "data-past:opacity-55",
          "data-picked:z-3 data-picked:shadow-[var(--shadow-md),0_0_0_2px_var(--background),0_0_0_3.5px_var(--event-bar)]",
          "data-pending:pointer-events-none data-pending:z-5 data-pending:bg-[color:color-mix(in_srgb,var(--event-bar)_22%,var(--background))] data-pending:text-foreground data-pending:shadow-md data-pending:inset-ring-[1.5px] data-pending:inset-ring-(--event-bar)",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: "event-block", variant, size, past, picked, pending },
    stateAttributesMapping: {
      variant: (v) => ({ "data-variant": String(v) }),
      size: (v) => ({ "data-size": String(v) }),
      past: (v) => (v ? { "data-past": "" } : null),
      picked: (v) => (v ? { "data-picked": "" } : null),
      pending: (v) => (v ? { "data-pending": "" } : null),
    },
  });
}

function EventBlockTitle({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="event-block-title"
      className={cn(
        "block shrink-0 truncate text-xs font-medium group-data-[size=short]/event:shrink group-data-[size=lg]/time-grid:text-[13px]/4 group-data-[variant=task]/event:flex group-data-[variant=task]/event:items-center group-data-[variant=task]/event:gap-1.25 empty:before:text-subtle-foreground empty:before:content-['New_event'] group-data-[size=short]/event:min-w-0 group-data-[size=short]/event:flex-initial",
        className,
      )}
      {...props}
    />
  );
}

function EventBlockTime({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="event-block-time"
      className={cn(
        "block shrink-0 text-[11px]/3.5 whitespace-nowrap tabular-nums opacity-72 group-data-[size=short]/event:flex-none group-data-[variant=task]/event:text-muted-foreground group-data-[variant=task]/event:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

function EventBlockDot({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="event-block-dot"
      aria-hidden="true"
      className={cn(
        "size-2.5 shrink-0 rounded-full inset-ring-[1.5px] inset-ring-(--event-bar)",
        className,
      )}
      {...props}
    />
  );
}

function EventBlockTag({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="event-block-tag"
      className={cn(
        "mb-0.5 inline-flex items-center gap-0.5 text-[10px] font-semibold tracking-subheading text-purple-base uppercase [&>svg]:size-3",
        className,
      )}
      {...props}
    />
  );
}

function EventBlockActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="event-block-actions"
      className={cn("absolute right-1.5 bottom-1.5 left-2.75 flex gap-1", className)}
      {...props}
    />
  );
}

function EventBlockResize({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="event-block-resize"
      aria-hidden="true"
      className={cn(
        "absolute inset-x-1 bottom-0 h-1.5 cursor-ns-resize",
        "after:absolute after:bottom-0.5 after:left-1/2 after:h-0.75 after:w-4 after:-translate-x-1/2 after:rounded-full after:bg-current after:opacity-0 after:transition-opacity after:duration-200 after:ease-out group-hover/event:after:opacity-40",
        className,
      )}
      {...props}
    />
  );
}

export {
  EventBlock,
  EventBlockActions,
  EventBlockDot,
  EventBlockResize,
  EventBlockTag,
  EventBlockTime,
  EventBlockTitle,
  tones as eventTones,
  type EventColor,
};
