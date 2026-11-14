import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { ControlShadow } from "@zaped/ui/components/control-shadow";
import { cn } from "@zaped/ui/lib/utils";
import { useId, type ComponentProps } from "react";

const mark =
  "absolute top-1/2 left-1/2 -translate-1/2 opacity-0 [&>path]:transition-[stroke-dashoffset] [&>path]:duration-300 [&>path]:ease-out [&>path]:[stroke-dasharray:1] [&>path]:[stroke-dashoffset:1]";

function CheckMark({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg
      width="10"
      height="8"
      viewBox="0 0 10 8"
      fill="none"
      aria-hidden="true"
      data-slot="check-mark"
      className={cn(
        mark,
        "in-data-checked:opacity-100 in-data-checked:[&>path]:[stroke-dashoffset:0]",
        className,
      )}
      {...props}
    >
      <path d="M1 3.5L4 6.5L9 1.5" stroke="currentColor" strokeWidth="1.5" pathLength={1} />
    </svg>
  );
}

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  const shadowId = useId();

  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer group/checkbox relative flex size-5 shrink-0 cursor-pointer items-center justify-center outline-none data-disabled:pointer-events-none",
        className,
      )}
      {...props}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect
          x="2"
          y="2"
          width="16"
          height="16"
          rx="4"
          className={cn(
            "fill-input transition duration-200 ease-out",
            "group-hover/checkbox:fill-input-hover group-focus/checkbox:fill-brand",
            "group-data-checked/checkbox:fill-brand group-data-indeterminate/checkbox:fill-brand",
            "group-hover/checkbox:group-data-checked/checkbox:fill-brand-darker group-hover/checkbox:group-data-indeterminate/checkbox:fill-brand-darker",
            "group-focus/checkbox:group-data-checked/checkbox:fill-brand-dark group-focus/checkbox:group-data-indeterminate/checkbox:fill-brand-dark",
            "group-data-disabled/checkbox:fill-input group-data-disabled/checkbox:group-data-checked/checkbox:fill-input group-data-disabled/checkbox:group-data-indeterminate/checkbox:fill-input",
          )}
        />
        <g filter={`url(#${shadowId})`}>
          <rect
            x="3.5"
            y="3.5"
            width="13"
            height="13"
            rx="2.6"
            className="fill-background transition duration-200 ease-out group-data-checked/checkbox:opacity-0 group-data-disabled/checkbox:hidden group-data-indeterminate/checkbox:opacity-0"
          />
        </g>
        <ControlShadow id={shadowId} />
      </svg>
      <CheckboxPrimitive.Indicator
        keepMounted
        data-slot="checkbox-indicator"
        className="pointer-events-none absolute inset-0 text-white"
      >
        <CheckMark />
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

export { Checkbox, CheckMark };
