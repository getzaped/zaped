import { mergeProps } from "@base-ui/react/merge-props";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

function ChipGroup({ className, ...props }: ToggleGroupPrimitive.Props) {
  return (
    <ToggleGroupPrimitive
      data-slot="chip-group"
      className={cn("flex gap-2 overflow-x-auto scrollbar-none", className)}
      {...props}
    />
  );
}

function Chip({ className, ...props }: TogglePrimitive.Props) {
  return (
    <TogglePrimitive
      data-slot="chip"
      className={cn(
        "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-background px-3 text-[13px] font-medium whitespace-nowrap text-muted-foreground inset-ring inset-ring-border outline-none transition duration-200 ease-out select-none",
        "hover:bg-accent hover:text-foreground focus-visible:shadow-focus",
        "data-pressed:bg-primary data-pressed:text-primary-foreground data-pressed:inset-ring-transparent",
        "disabled:pointer-events-none disabled:bg-muted disabled:text-disabled-foreground disabled:inset-ring-transparent",
        "[&>svg]:size-4 [&>svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

function ChipToken({ className, render, ...props }: useRender.ComponentProps<"span">) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(
          "inline-flex h-5.5 shrink-0 items-center gap-1 rounded-md bg-muted px-2 text-xs font-medium whitespace-nowrap text-muted-foreground inset-ring inset-ring-border [&>svg]:size-3.5 [&>svg]:shrink-0",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: "chip-token" },
  });
}

function ChipSwatch({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="chip-swatch"
      aria-hidden="true"
      className={cn("size-2 shrink-0 rounded-xs", className)}
      {...props}
    />
  );
}

export { Chip, ChipGroup, ChipSwatch, ChipToken };
