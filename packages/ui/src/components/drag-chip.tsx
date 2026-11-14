import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

function DragChip({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="drag-chip"
      aria-hidden="true"
      className={cn(
        "pointer-events-none inline-flex h-6.5 max-w-55 items-center gap-1.5 rounded-[7px] bg-primary pr-2.5 pl-2 text-xs font-medium whitespace-nowrap text-primary-foreground shadow-md",
        className,
      )}
      {...props}
    />
  );
}

function DragChipLabel({ className, ...props }: ComponentProps<"span">) {
  return <span data-slot="drag-chip-label" className={cn("truncate", className)} {...props} />;
}

export { DragChip, DragChipLabel };
