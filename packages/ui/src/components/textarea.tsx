import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-28 w-full resize-none rounded-xl bg-background px-3 py-2.5 text-sm text-foreground shadow-xs inset-ring inset-ring-border outline-none transition duration-200 ease-out",
        "placeholder:text-subtle-foreground placeholder:transition-colors hover:placeholder:text-muted-foreground focus:placeholder:text-muted-foreground",
        "hover:not-focus:bg-muted hover:not-focus:shadow-none not-aria-invalid:hover:not-focus:inset-ring-transparent",
        "not-aria-invalid:focus:shadow-focus not-aria-invalid:focus:inset-ring-foreground",
        "aria-invalid:inset-ring-destructive aria-invalid:focus:shadow-focus-destructive",
        "disabled:pointer-events-none disabled:bg-muted disabled:text-disabled-foreground disabled:shadow-none disabled:inset-ring-transparent disabled:placeholder:text-disabled-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
