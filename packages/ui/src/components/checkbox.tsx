import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { cn } from "@zaped/ui/lib/utils";

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer group/checkbox relative flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] bg-input outline-none transition duration-200 ease-out",
        "before:pointer-events-none before:absolute before:inset-[1.5px] before:rounded-[2.6px] before:bg-background before:shadow-control before:transition-opacity before:duration-200",
        "after:absolute after:-inset-x-3 after:-inset-y-2",
        "hover:bg-input-hover focus-visible:bg-brand",
        "data-checked:bg-brand data-checked:before:opacity-0 data-checked:hover:bg-brand-darker data-indeterminate:bg-brand data-indeterminate:before:opacity-0 data-indeterminate:hover:bg-brand-darker",
        "data-disabled:pointer-events-none data-disabled:bg-input data-disabled:before:hidden data-checked:data-disabled:bg-input data-indeterminate:data-disabled:bg-input",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="relative grid place-content-center text-white"
      >
        <svg
          width="10"
          height="8"
          viewBox="0 0 10 8"
          fill="none"
          aria-hidden="true"
          className="group-data-indeterminate/checkbox:hidden"
        >
          <path d="M1 3.5L4 6.5L9 1.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <svg
          width="8"
          height="2"
          viewBox="0 0 8 2"
          fill="none"
          aria-hidden="true"
          className="hidden group-data-indeterminate/checkbox:block"
        >
          <path d="M0 1H8" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
