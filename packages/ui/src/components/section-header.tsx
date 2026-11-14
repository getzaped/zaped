import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

function SectionHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="section-header"
      className={cn("flex min-h-7 items-center justify-between gap-3", className)}
      {...props}
    />
  );
}

function SectionHeaderTitle({ className, ...props }: ComponentProps<"h3">) {
  return (
    <h3
      data-slot="section-header-title"
      className={cn("min-w-0 truncate text-base font-medium text-foreground", className)}
      {...props}
    />
  );
}

function SectionHeaderMeta({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="section-header-meta"
      className={cn("shrink-0 text-xs text-subtle-foreground", className)}
      {...props}
    />
  );
}

function SectionHeaderAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="section-header-action"
      className={cn("flex shrink-0 items-center gap-1", className)}
      {...props}
    />
  );
}

export { SectionHeader, SectionHeaderAction, SectionHeaderMeta, SectionHeaderTitle };
