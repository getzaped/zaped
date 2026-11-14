import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-0.5 rounded bg-background px-1.5 font-sans text-xs font-medium tracking-subheading whitespace-nowrap text-subtle-foreground inset-ring inset-ring-border select-none in-data-[slot=tooltip-content]:bg-primary-foreground/16 in-data-[slot=tooltip-content]:text-primary-foreground in-data-[slot=tooltip-content]:inset-ring-transparent in-[[data-slot=button][data-variant=default]]:h-[18px] in-[[data-slot=button][data-variant=default]]:bg-transparent in-[[data-slot=button][data-variant=default]]:px-1 in-[[data-slot=button][data-variant=default]]:text-current in-[[data-slot=button][data-variant=default]]:opacity-64 in-[[data-slot=button][data-variant=default]]:inset-ring-current [&_svg:not([class*='size-'])]:size-3",
        className,
      )}
      {...props}
    />
  );
}

function KbdGroup({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  );
}

export { Kbd, KbdGroup };
