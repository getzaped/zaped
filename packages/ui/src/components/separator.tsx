import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";
import { cn } from "@zaped/ui/lib/utils";

const lines = "before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border";

const variants = {
  line: "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
  "line-spacing":
    "relative h-1 w-full before:absolute before:inset-x-0 before:top-1/2 before:h-px before:-translate-y-1/2 before:bg-border",
  "line-text": cn("flex w-full items-center gap-2.5 text-2xs text-subtle-foreground", lines),
  content: cn("flex w-full items-center gap-2.5", lines),
  text: "w-full px-2 py-1 text-xs font-medium tracking-subheading text-subtle-foreground",
  "solid-text":
    "w-full bg-muted px-5 py-1.5 text-xs font-medium tracking-subheading text-subtle-foreground uppercase",
} as const;

function Separator({
  className,
  orientation = "horizontal",
  variant = "line",
  ...props
}: SeparatorPrimitive.Props & { variant?: keyof typeof variants }) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      data-variant={variant}
      orientation={orientation}
      className={cn(variants[variant], className)}
      {...props}
    />
  );
}

export { Separator };
