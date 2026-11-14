import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

function Textarea({
  className,
  resizable = false,
  ...props
}: ComponentProps<"textarea"> & { resizable?: boolean }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-28 w-full rounded-xl bg-background px-3 py-2.5 text-sm text-foreground shadow-xs inset-ring inset-ring-border outline-none transition duration-200 ease-out",
        "placeholder:text-subtle-foreground placeholder:transition placeholder:duration-200 placeholder:ease-out hover:placeholder:text-muted-foreground focus:placeholder:text-muted-foreground",
        "hover:not-focus:bg-muted not-aria-invalid:hover:not-focus:inset-ring-transparent",
        "not-aria-invalid:focus:shadow-focus not-aria-invalid:focus:inset-ring-foreground",
        "enabled:aria-invalid:inset-ring-destructive aria-invalid:focus:shadow-focus-destructive",
        "disabled:pointer-events-none disabled:bg-muted disabled:text-disabled-foreground disabled:inset-ring-transparent disabled:placeholder:text-disabled-foreground",
        resizable ? "resize-handle" : "resize-none",
        className,
      )}
      {...props}
    />
  );
}

function TextareaCounter({
  className,
  current,
  max,
  ...props
}: ComponentProps<"span"> & { current: number; max: number }) {
  return (
    <span
      data-slot="textarea-counter"
      data-over={current > max || undefined}
      className={cn(
        "text-2xs text-subtle-foreground tabular-nums group-control-disabled/input-group:text-disabled-foreground data-over:text-destructive",
        className,
      )}
      {...props}
    >
      {current}/{max}
    </span>
  );
}

export { Textarea, TextareaCounter };
