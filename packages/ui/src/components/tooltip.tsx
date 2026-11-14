import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { cn } from "@zaped/ui/lib/utils";

function TooltipProvider({ delay = 700, ...props }: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delay={delay} {...props} />;
}

function Tooltip({ ...props }: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

function TooltipTrigger({ ...props }: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

function TooltipContent({
  className,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset">) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-md bg-primary px-2.5 py-1 text-sm text-primary-foreground shadow-tooltip has-data-[slot=kbd]:pr-1.5",
            "data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
            "**:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50",
            "data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className,
          )}
          {...props}
        >
          {children}
          <TooltipPrimitive.Arrow className="z-50 size-2 rounded-bl-[3px] bg-primary [clip-path:polygon(0_100%,0_0,100%_100%)] data-[side=top]:top-full data-[side=top]:-translate-y-[calc(50%+1px)] data-[side=top]:-rotate-45 data-[side=bottom]:bottom-full data-[side=bottom]:translate-y-[calc(50%+1px)] data-[side=bottom]:rotate-135 data-[side=left]:left-full data-[side=left]:-translate-x-[calc(50%+1px)] data-[side=left]:-rotate-135 data-[side=inline-start]:left-full data-[side=inline-start]:-translate-x-[calc(50%+1px)] data-[side=inline-start]:-rotate-135 data-[side=right]:right-full data-[side=right]:translate-x-[calc(50%+1px)] data-[side=right]:rotate-45 data-[side=inline-end]:right-full data-[side=inline-end]:translate-x-[calc(50%+1px)] data-[side=inline-end]:rotate-45" />
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
