import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "group/label flex cursor-pointer items-center gap-px text-sm font-medium text-foreground select-none aria-disabled:pointer-events-none aria-disabled:text-disabled-foreground group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:text-disabled-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
