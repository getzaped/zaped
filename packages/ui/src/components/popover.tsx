import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { RiCloseLine } from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

function Popover<Payload>({ ...props }: PopoverPrimitive.Root.Props<Payload>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger<Payload>({ ...props }: PopoverPrimitive.Trigger.Props<Payload>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

const createPopoverHandle = PopoverPrimitive.createHandle;

function PopoverContent({
  className,
  anchor,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 12,
  collisionPadding = 12,
  arrowPadding = 12,
  showArrow = true,
  children,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    "anchor" | "align" | "alignOffset" | "side" | "sideOffset" | "collisionPadding" | "arrowPadding"
  > & { showArrow?: boolean }) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        anchor={anchor}
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        arrowPadding={arrowPadding}
        className="isolate z-50"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            "z-50 w-max max-w-(--available-width) origin-(--transform-origin) rounded-md bg-popover p-5 text-sm text-popover-foreground shadow-md inset-ring inset-ring-border outline-hidden duration-150",
            "data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
            "data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className,
          )}
          {...props}
        >
          {children}
          {showArrow && (
            <PopoverPrimitive.Arrow
              data-slot="popover-arrow"
              className={cn(
                "size-[11px] rounded-bl-[3px] border border-border bg-popover [clip-path:polygon(0_100%,0_0,100%_100%)]",
                "data-[side=top]:top-full data-[side=top]:-translate-y-[calc(50%+1px)] data-[side=top]:-rotate-45",
                "data-[side=bottom]:bottom-full data-[side=bottom]:translate-y-[calc(50%+1px)] data-[side=bottom]:rotate-135",
                "data-[side=left]:left-full data-[side=left]:-translate-x-[calc(50%+1px)] data-[side=left]:-rotate-135 data-[side=inline-start]:left-full data-[side=inline-start]:-translate-x-[calc(50%+1px)] data-[side=inline-start]:-rotate-135",
                "data-[side=right]:right-full data-[side=right]:translate-x-[calc(50%+1px)] data-[side=right]:rotate-45 data-[side=inline-end]:right-full data-[side=inline-end]:translate-x-[calc(50%+1px)] data-[side=inline-end]:rotate-45",
              )}
            />
          )}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

function PopoverClose({ className, children, ...props }: PopoverPrimitive.Close.Props) {
  return (
    <PopoverPrimitive.Close
      data-slot="popover-close"
      aria-label="Close"
      render={<Button variant="ghost" size="icon-xs" />}
      className={cn("absolute top-4 right-4", className)}
      {...props}
    >
      {children ?? <RiCloseLine />}
    </PopoverPrimitive.Close>
  );
}

function PopoverFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-footer"
      className={cn(
        "mt-1.5 flex items-center justify-between gap-2 border-t border-border pt-1.5",
        className,
      )}
      {...props}
    />
  );
}

function PopoverHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="popover-header" className={cn("flex flex-col gap-1", className)} {...props} />
  );
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("text-sm font-medium text-foreground", className)}
      {...props}
    />
  );
}

function PopoverDescription({ className, ...props }: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  createPopoverHandle,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverFooter,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
};
