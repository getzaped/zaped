import { RiLoader4Line } from "@remixicon/react";
import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

function Spinner({ className, ...props }: ComponentProps<typeof RiLoader4Line>) {
  return (
    <RiLoader4Line
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn("size-4 shrink-0 animate-spin motion-reduce:animate-none", className)}
      {...props}
    />
  );
}

export { Spinner };
