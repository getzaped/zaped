import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { RiAddLine } from "@remixicon/react";
import { ColorPicker } from "@zaped/ui/components/color-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@zaped/ui/components/popover";
import { cn } from "@zaped/ui/lib/utils";
import type { CSSProperties } from "react";

const CUSTOM_GRADIENT =
  "conic-gradient(var(--color-red-500),var(--color-yellow-500),var(--color-green-500),var(--color-sky-500),var(--color-blue-500),var(--color-purple-500),var(--color-pink-500),var(--color-red-500))";

const swatchStyle = (color: string) => ({ "--swatch": color }) as CSSProperties;

const swatch =
  "relative grid size-5 shrink-0 cursor-pointer place-items-center rounded-full bg-(--swatch) outline-none transition-shadow duration-200 ease-out focus-visible:shadow-focus";

const sameColor = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

function ColorSwatches({
  className,
  value,
  onValueChange,
  colors,
  customLabel = "Custom colour",
  ...props
}: Omit<RadioGroupPrimitive.Props, "value" | "onValueChange"> & {
  value: string;
  onValueChange: (color: string) => void;
  colors: readonly string[];
  customLabel?: string;
}) {
  const isCustom = !colors.some((color) => sameColor(color, value));

  return (
    <RadioGroupPrimitive
      data-slot="color-swatches"
      value={isCustom ? null : value}
      onValueChange={(next) => {
        if (typeof next === "string") onValueChange(next);
      }}
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    >
      {colors.map((color) => (
        <RadioPrimitive.Root
          key={color}
          value={color}
          aria-label={color}
          style={swatchStyle(color)}
          className={cn(
            swatch,
            "data-checked:shadow-[0_0_0_2px_var(--background),0_0_0_3.5px_var(--swatch)]",
          )}
        />
      ))}
      <Popover>
        <PopoverTrigger
          data-slot="color-swatches-custom"
          data-selected={isCustom || undefined}
          aria-label={customLabel}
          style={isCustom ? swatchStyle(value) : { background: CUSTOM_GRADIENT }}
          className={cn(
            swatch,
            "data-selected:shadow-[0_0_0_2px_var(--background),0_0_0_3.5px_var(--swatch)]",
          )}
        >
          {!isCustom && <RiAddLine className="size-3 text-white" />}
        </PopoverTrigger>
        <PopoverContent side="bottom" align="start" showArrow={false} className="p-3">
          <ColorPicker value={value} onValueChange={onValueChange} label={customLabel} />
        </PopoverContent>
      </Popover>
    </RadioGroupPrimitive>
  );
}

export { ColorSwatches };
