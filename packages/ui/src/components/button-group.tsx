import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { Separator } from "@zaped/ui/components/separator";
import { cn } from "@zaped/ui/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

const buttonGroupVariants = cva(
  "flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 has-[>[data-slot=button-group]]:gap-2 [&>input]:flex-1 [&>[data-variant=outline]]:shadow-none! [&>[data-variant=outline]]:hover:text-muted-foreground! [&>[data-variant=outline]]:hover:inset-ring-border! [&>[data-variant=outline]]:focus-visible:bg-muted",
  {
    variants: {
      orientation: {
        horizontal:
          "[&>[data-slot]:not(:last-child)]:rounded-r-none [&>[data-slot]~[data-slot]]:-ml-[1.5px] [&>[data-slot]~[data-slot]]:rounded-l-none",
        vertical:
          "flex-col [&>[data-slot]:not(:last-child)]:rounded-b-none [&>[data-slot]~[data-slot]]:-mt-[1.5px] [&>[data-slot]~[data-slot]]:rounded-t-none",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  },
);

function ButtonGroup({
  className,
  orientation,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  );
}

function ButtonGroupText({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex items-center gap-2 rounded-lg bg-muted px-2.5 text-sm font-medium text-muted-foreground inset-ring inset-ring-border tabular-nums [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "button-group-text",
    },
  });
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "relative self-stretch bg-border data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto",
        className,
      )}
      {...props}
    />
  );
}

export { ButtonGroup, ButtonGroupSeparator, ButtonGroupText, buttonGroupVariants };
