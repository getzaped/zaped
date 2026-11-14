import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { ControlShadow } from "@zaped/ui/components/control-shadow";
import { cn } from "@zaped/ui/lib/utils";
import { useId } from "react";

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("grid w-full gap-2", className)}
      {...props}
    />
  );
}

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  const shadowId = useId();

  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(
        "peer group/radio relative flex size-5 shrink-0 cursor-pointer items-center justify-center outline-none data-disabled:pointer-events-none",
        className,
      )}
      {...props}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle
          cx="10"
          cy="10"
          r="8"
          className={cn(
            "fill-input transition duration-200 ease-out",
            "group-hover/radio:fill-input-hover group-focus/radio:fill-brand group-data-disabled/radio:fill-input group-data-checked/radio:fill-background",
          )}
        />
        <g filter={`url(#${shadowId})`}>
          <circle
            cx="10"
            cy="10"
            r="6.5"
            className="fill-background group-data-disabled/radio:hidden"
          />
        </g>
        <ControlShadow id={shadowId} />
      </svg>
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="pointer-events-none absolute inset-0"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle
            cx="10"
            cy="10"
            r="6"
            strokeWidth="4"
            className="stroke-brand transition duration-200 ease-out group-hover/radio:stroke-brand-darker group-focus/radio:stroke-brand-dark group-data-disabled/radio:stroke-input"
          />
        </svg>
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  );
}

export { RadioGroup, RadioGroupItem };
