import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { CheckMark } from "@zaped/ui/components/checkbox";
import { cn } from "@zaped/ui/lib/utils";
import type { CSSProperties } from "react";

function ColorCheck({
  className,
  color,
  shape = "round",
  size = "default",
  ...props
}: Omit<CheckboxPrimitive.Root.Props, "style"> & {
  color?: string;
  shape?: "round" | "square";
  size?: "sm" | "default" | "lg";
}) {
  return (
    <CheckboxPrimitive.Root
      data-slot="color-check"
      data-shape={shape}
      data-size={size}
      style={{ "--check-color": color ?? "var(--input-hover)" } as CSSProperties}
      className={cn(
        "relative flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full text-white inset-ring-[1.5px] inset-ring-(--check-color) outline-none transition duration-200 ease-out data-[shape=square]:rounded-[4px] data-[size=sm]:size-3.5 data-[size=lg]:size-5.5",
        "focus-visible:shadow-focus data-checked:bg-(--check-color) data-checked:inset-ring-0",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator keepMounted className="pointer-events-none flex">
        <CheckMark
          className={cn(
            "static translate-0",
            size === "sm" && "size-2",
            size === "lg" && "h-2.75 w-3.5",
          )}
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { ColorCheck };
