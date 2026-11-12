import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { cn } from "@zaped/ui/lib/utils";

const mark =
  "absolute top-1/2 left-1/2 -translate-1/2 opacity-0 [&>path]:transition-[stroke-dashoffset] [&>path]:duration-300 [&>path]:ease-out [&>path]:[stroke-dasharray:1] [&>path]:[stroke-dashoffset:1]";

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer group/checkbox relative flex size-5 shrink-0 cursor-pointer items-center justify-center outline-none",
        "before:pointer-events-none before:absolute before:inset-0.5 before:rounded-[4px] before:bg-input before:transition before:duration-200 before:ease-out",
        "after:pointer-events-none after:absolute after:inset-[3.5px] after:rounded-[2.6px] after:bg-background after:shadow-control after:transition after:duration-200 after:ease-out",
        "hover:before:bg-input-hover focus:before:bg-brand",
        "data-checked:before:bg-brand data-checked:after:opacity-0 data-checked:hover:before:bg-brand-darker data-checked:focus:before:bg-brand-dark",
        "data-indeterminate:before:bg-brand data-indeterminate:after:opacity-0 data-indeterminate:hover:before:bg-brand-darker data-indeterminate:focus:before:bg-brand-dark",
        "data-disabled:pointer-events-none data-disabled:before:bg-input data-disabled:after:hidden data-checked:data-disabled:before:bg-input data-indeterminate:data-disabled:before:bg-input",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        keepMounted
        data-slot="checkbox-indicator"
        className="pointer-events-none absolute inset-0 z-10 text-white"
      >
        <svg
          width="10"
          height="8"
          viewBox="0 0 10 8"
          fill="none"
          aria-hidden="true"
          className={cn(
            mark,
            "group-data-checked/checkbox:opacity-100 group-data-checked/checkbox:[&>path]:[stroke-dashoffset:0]",
          )}
        >
          <path d="M1 3.5L4 6.5L9 1.5" stroke="currentColor" strokeWidth="1.5" pathLength={1} />
        </svg>
        <svg
          width="8"
          height="2"
          viewBox="0 0 8 2"
          fill="none"
          aria-hidden="true"
          className={cn(
            mark,
            "group-data-indeterminate/checkbox:opacity-100 group-data-indeterminate/checkbox:[&>path]:[stroke-dashoffset:0]",
          )}
        >
          <path d="M0 1H8" stroke="currentColor" strokeWidth="1.5" pathLength={1} />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
