import { RiCloseLine } from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { NoticeSky } from "@zaped/ui/components/notice-art";
import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

const sceneTones = {
  day: "from-(--notice-sky-day-from) to-(--notice-sky-day-to) [--notice-ray:var(--notice-ray-day)]",
  overcast:
    "from-(--notice-sky-overcast-from) to-(--notice-sky-overcast-to) [--notice-ray:var(--notice-ray-overcast)]",
} as const;

function NoticeCard({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="notice-card"
      className={cn(
        "ml-auto flex w-66 flex-col overflow-hidden rounded-md bg-popover pb-3.5 text-sm text-popover-foreground shadow-lg inset-ring inset-ring-border",
        className,
      )}
      {...props}
    />
  );
}

function NoticeCardScene({
  tone = "day",
  className,
  children,
  ...props
}: ComponentProps<"div"> & { tone?: keyof typeof sceneTones }) {
  return (
    <div
      data-slot="notice-card-scene"
      data-tone={tone}
      className={cn(
        "relative flex h-25 shrink-0 items-start justify-center bg-linear-to-b pt-8",
        sceneTones[tone],
        className,
      )}
      {...props}
    >
      <NoticeSky />
      {children}
    </div>
  );
}

function NoticeCardClose({ className, children, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="notice-card-close"
      aria-label="Close"
      className={cn(
        "absolute top-2.5 right-2.5 z-10 grid size-6 cursor-pointer place-items-center rounded-full bg-(--notice-close) text-(--notice-close-ink) outline-none backdrop-blur-sm transition-colors hover:text-foreground focus-visible:shadow-focus [&>svg]:size-3.5",
        className,
      )}
      {...props}
    >
      {children ?? <RiCloseLine />}
    </button>
  );
}

function NoticeCardBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="notice-card-body"
      className={cn("flex flex-col gap-1 px-3.5 pt-0.5", className)}
      {...props}
    />
  );
}

function NoticeCardTitle({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="notice-card-title"
      className={cn("text-base font-medium text-foreground", className)}
      {...props}
    />
  );
}

function NoticeCardDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="notice-card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function NoticeCardAction({ className, ...props }: ComponentProps<typeof Button>) {
  return (
    <Button data-slot="notice-card-action" className={cn("mx-3.5 mt-3.5", className)} {...props} />
  );
}

export {
  NoticeCard,
  NoticeCardAction,
  NoticeCardBody,
  NoticeCardClose,
  NoticeCardDescription,
  NoticeCardScene,
  NoticeCardTitle,
};
