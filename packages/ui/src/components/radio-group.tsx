import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cn } from "@zaped/ui/lib/utils";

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
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(
        "group/radio-group-item peer relative flex size-5 shrink-0 cursor-pointer items-center justify-center outline-none",
        "before:pointer-events-none before:absolute before:inset-0.5 before:rounded-full before:bg-input before:transition before:duration-200 before:ease-out",
        "after:pointer-events-none after:absolute after:inset-[3.5px] after:rounded-full after:bg-background after:shadow-control",
        "hover:before:bg-input-hover focus:before:bg-brand data-checked:before:bg-background",
        "data-disabled:pointer-events-none data-disabled:before:bg-input data-disabled:after:hidden data-checked:data-disabled:before:bg-background",
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className={cn(
          "pointer-events-none absolute inset-0.5 z-10 rounded-full border-4 border-brand transition duration-200 ease-out",
          "group-hover/radio-group-item:border-brand-darker group-focus/radio-group-item:border-brand-dark group-data-disabled/radio-group-item:border-input",
        )}
      />
    </RadioPrimitive.Root>
  );
}

export { RadioGroup, RadioGroupItem };
