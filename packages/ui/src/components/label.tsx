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

function LabelAsterisk({ className, children, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="label-asterisk"
      aria-hidden="true"
      className={cn(
        "text-brand group-aria-disabled/label:text-disabled-foreground group-data-[disabled=true]:text-disabled-foreground",
        className,
      )}
      {...props}
    >
      {children ?? "*"}
    </span>
  );
}

function LabelSub({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="label-sub"
      className={cn(
        "ml-1 text-sm font-normal text-muted-foreground group-aria-disabled/label:text-disabled-foreground group-data-[disabled=true]:text-disabled-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Label, LabelAsterisk, LabelSub };
