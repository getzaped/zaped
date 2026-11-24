import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

const bare =
  "w-full min-w-0 bg-transparent text-foreground outline-none placeholder:text-subtle-foreground";

function EventComposer({ className, ...props }: ComponentProps<"form">) {
  return (
    <form
      data-slot="event-composer"
      autoComplete="off"
      className={cn("flex w-120 max-w-full flex-col text-[13px]", className)}
      {...props}
    />
  );
}

function EventComposerHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="event-composer-header"
      className={cn("border-b border-border px-4 pt-4 pb-3", className)}
      {...props}
    />
  );
}

function EventComposerTitle({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      data-slot="event-composer-title"
      placeholder="New event"
      className={cn(bare, "text-[15px] font-semibold tracking-[-0.01em]", className)}
      {...props}
    />
  );
}

function EventComposerDescription({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      data-slot="event-composer-description"
      placeholder="Add description"
      className={cn(bare, "mt-1", className)}
      {...props}
    />
  );
}

function EventComposerRow({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="event-composer-row"
      className={cn(
        "flex min-h-11 items-center gap-2.5 border-b border-border px-4 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-subtle-foreground",
        className,
      )}
      {...props}
    />
  );
}

function EventComposerInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <input data-slot="event-composer-input" className={cn(bare, "flex-1", className)} {...props} />
  );
}

function EventComposerValue({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="event-composer-value"
      className={cn("font-medium text-foreground tabular-nums", className)}
      {...props}
    />
  );
}

function EventComposerOption({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      data-slot="event-composer-option"
      className={cn(
        "ml-auto inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-muted-foreground [&+&]:ml-3 [&>svg]:size-4 [&>svg]:text-subtle-foreground",
        className,
      )}
      {...props}
    />
  );
}

function EventComposerFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="event-composer-footer"
      className={cn("flex h-13 items-center gap-0.5 pr-3 pl-1.5", className)}
      {...props}
    />
  );
}

export {
  EventComposer,
  EventComposerDescription,
  EventComposerFooter,
  EventComposerHeader,
  EventComposerInput,
  EventComposerOption,
  EventComposerRow,
  EventComposerTitle,
  EventComposerValue,
};
