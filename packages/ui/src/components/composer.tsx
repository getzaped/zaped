import { cn } from "@zaped/ui/lib/utils";
import { useRef, type ComponentProps, type ReactNode } from "react";

type ComposerMark = { start: number; end: number; tone: "date" | "priority" | "tag" };

const markTones = {
  date: "bg-blue-lighter text-blue-base shadow-[0_0_0_2px_var(--blue-lighter)]",
  priority: "bg-red-lighter text-red-base shadow-[0_0_0_2px_var(--red-lighter)]",
  tag: "bg-muted text-muted-foreground shadow-[0_0_0_2px_var(--muted)]",
} as const;

function Composer({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="composer"
      className={cn(
        "flex flex-col gap-3 rounded-md bg-background p-3.5 text-sm shadow-xs inset-ring inset-ring-border transition duration-200 ease-out focus-within:shadow-focus focus-within:inset-ring-foreground",
        className,
      )}
      {...props}
    />
  );
}

const field =
  "w-full min-w-0 border-0 bg-transparent p-0 text-sm/5 tracking-[inherit] whitespace-pre outline-none";

function highlight(text: string, marks: ComposerMark[]) {
  const sorted = [...marks].sort((a, b) => a.start - b.start);
  const parts: ReactNode[] = [];
  let at = 0;
  for (const m of sorted) {
    if (m.start > at) parts.push(text.slice(at, m.start));
    parts.push(
      <mark key={m.start} className={cn("rounded-sm", markTones[m.tone])}>
        {text.slice(m.start, m.end)}
      </mark>,
    );
    at = m.end;
  }
  parts.push(text.slice(at));
  return parts;
}

function ComposerInput({
  className,
  marks,
  onScroll,
  ...props
}: ComponentProps<"input"> & { marks?: ComposerMark[] }) {
  const mirror = useRef<HTMLDivElement>(null);

  if (!marks) {
    return (
      <input
        data-slot="composer-input"
        className={cn(field, "text-foreground placeholder:text-subtle-foreground", className)}
        onScroll={onScroll}
        {...props}
      />
    );
  }

  const text = String(props.value ?? props.defaultValue ?? "");

  return (
    <div data-slot="composer-input" className={cn("relative min-w-0 flex-1", className)}>
      <div
        ref={mirror}
        aria-hidden="true"
        className={cn(
          field,
          "pointer-events-none absolute inset-0 overflow-hidden text-foreground",
        )}
      >
        {highlight(text, marks)}
      </div>
      <input
        className={cn(
          field,
          "relative text-transparent caret-foreground placeholder:text-subtle-foreground",
        )}
        onScroll={(e) => {
          if (mirror.current) mirror.current.scrollLeft = e.currentTarget.scrollLeft;
          onScroll?.(e);
        }}
        {...props}
      />
    </div>
  );
}

function ComposerFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="composer-footer"
      className={cn("flex items-center gap-1.5", className)}
      {...props}
    />
  );
}

function ComposerHints({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="composer-hints"
      className={cn("flex flex-wrap gap-1.5", className)}
      {...props}
    />
  );
}

function ComposerHint({ className, type = "button", ...props }: ComponentProps<"button">) {
  return (
    <button
      data-slot="composer-hint"
      type={type}
      className={cn(
        "h-7 cursor-pointer rounded-full bg-muted px-2.5 text-xs font-medium text-muted-foreground outline-none transition duration-200 ease-out hover:bg-input hover:text-foreground focus-visible:shadow-focus",
        className,
      )}
      {...props}
    />
  );
}

function ComposerPreview({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="composer-preview"
      className={cn(
        "flex flex-wrap items-center gap-1 text-xs text-subtle-foreground empty:hidden",
        className,
      )}
      {...props}
    />
  );
}

export {
  Composer,
  ComposerFooter,
  ComposerHint,
  ComposerHints,
  ComposerInput,
  ComposerPreview,
  type ComposerMark,
};
