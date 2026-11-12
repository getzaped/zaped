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
        "group/radio-group-item peer relative flex aspect-square size-4 shrink-0 cursor-pointer items-center justify-center rounded-full bg-input outline-none transition duration-200 ease-out",
        "before:pointer-events-none before:absolute before:inset-[1.5px] before:rounded-full before:bg-background before:shadow-control before:transition-opacity before:duration-200",
        "after:absolute after:-inset-x-3 after:-inset-y-2",
        "hover:bg-input-hover focus-visible:bg-brand",
        "data-checked:bg-brand data-checked:before:opacity-0 data-checked:hover:bg-brand-darker",
        "data-disabled:pointer-events-none data-disabled:bg-input data-disabled:before:hidden data-checked:data-disabled:bg-input",
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="relative flex size-4 items-center justify-center"
      >
        <span className="size-2 rounded-full bg-white" />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  );
}

export { RadioGroup, RadioGroupItem };
