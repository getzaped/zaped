import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { toggleVariants } from "@zaped/ui/components/toggle";
import { cn } from "@zaped/ui/lib/utils";
import { type VariantProps } from "class-variance-authority";
import { createContext, useContext, type CSSProperties } from "react";

type ToggleGroupContextValue = VariantProps<typeof toggleVariants> & { spacing?: number };

const ToggleGroupContext = createContext<ToggleGroupContextValue>({
  size: "lg",
  variant: "default",
  spacing: 0,
});

function ToggleGroup({
  className,
  variant = "default",
  size = "lg",
  spacing = 0,
  orientation = "horizontal",
  children,
  ...props
}: ToggleGroupPrimitive.Props & VariantProps<typeof toggleVariants> & { spacing?: number }) {
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      orientation={orientation}
      style={{ "--gap": spacing } as CSSProperties}
      className={cn(
        "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] data-vertical:flex-col data-vertical:items-stretch",
        className,
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size, spacing }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  );
}

function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  const context = useContext(ToggleGroupContext);
  const resolvedSize = size ?? context.size;

  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      data-size={resolvedSize}
      data-spacing={context.spacing}
      className={cn(
        toggleVariants({ variant: variant ?? context.variant, size: resolvedSize }),
        "shrink-0 focus:z-10",
        "data-[spacing=0]:rounded-none",
        "group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-l-md group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-r-md group-data-horizontal/toggle-group:data-[spacing=0]:not-first:-ml-[1.5px]",
        "group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-md group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-md group-data-vertical/toggle-group:data-[spacing=0]:not-first:-mt-[1.5px]",
        "group-data-horizontal/toggle-group:data-[spacing=0]:data-[size=sm]:first:rounded-l-md group-data-horizontal/toggle-group:data-[spacing=0]:data-[size=sm]:last:rounded-r-md group-data-vertical/toggle-group:data-[spacing=0]:data-[size=sm]:first:rounded-t-md group-data-vertical/toggle-group:data-[spacing=0]:data-[size=sm]:last:rounded-b-md",
        className,
      )}
      {...props}
    >
      {children}
    </TogglePrimitive>
  );
}

export { ToggleGroup, ToggleGroupItem };
