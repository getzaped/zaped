import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@zaped/ui/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

function BubbleGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="bubble-group"
      className={cn("flex min-w-0 flex-col gap-1", className)}
      {...props}
    />
  );
}

const bubbleVariants = cva(
  "group/bubble relative flex w-fit max-w-[85%] min-w-0 flex-col gap-1 group-data-[align=end]/message:self-end data-[align=end]:self-end",
  {
    variants: {
      variant: {
        default: "",
        secondary: "",
        tinted: "",
        outline: "",
        ghost: "max-w-full",
        destructive: "",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Bubble({
  variant = "default",
  align = "start",
  className,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof bubbleVariants> & { align?: "start" | "end" }) {
  return (
    <div
      data-slot="bubble"
      data-variant={variant}
      data-align={align}
      className={cn(bubbleVariants({ variant }), className)}
      {...props}
    />
  );
}

function BubbleContent({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "w-fit max-w-full min-w-0 rounded-xl px-3 py-2 text-sm wrap-break-word outline-none transition duration-200 ease-out group-data-[align=end]/bubble:self-end group-data-[align=end]/bubble:rounded-br-sm group-data-[align=start]/bubble:rounded-bl-sm [button]:cursor-pointer [button]:text-left focus-visible:shadow-focus",
          "group-data-[variant=default]/bubble:bg-primary group-data-[variant=default]/bubble:text-primary-foreground group-data-[variant=default]/bubble:[a,button]:hover:bg-surface",
          "group-data-[variant=secondary]/bubble:bg-muted group-data-[variant=secondary]/bubble:text-foreground group-data-[variant=secondary]/bubble:[a,button]:hover:bg-input",
          "group-data-[variant=tinted]/bubble:bg-brand-lighter group-data-[variant=tinted]/bubble:text-foreground",
          "group-data-[variant=outline]/bubble:bg-background group-data-[variant=outline]/bubble:inset-ring group-data-[variant=outline]/bubble:inset-ring-border group-data-[variant=outline]/bubble:[a,button]:hover:bg-accent",
          "group-data-[variant=ghost]/bubble:rounded-none group-data-[variant=ghost]/bubble:p-0",
          "group-data-[variant=destructive]/bubble:bg-destructive-lighter group-data-[variant=destructive]/bubble:text-destructive",
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "bubble-content",
    },
  });
}

const bubbleReactionsVariants = cva(
  "absolute z-10 flex w-fit shrink-0 items-center justify-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-xs ring-2 ring-background has-[button]:p-0",
  {
    variants: {
      side: {
        top: "top-0 -translate-y-3/4",
        bottom: "bottom-0 translate-y-3/4",
      },
      align: {
        start: "left-3",
        end: "right-3",
      },
    },
    defaultVariants: {
      side: "bottom",
      align: "end",
    },
  },
);

function BubbleReactions({
  side = "bottom",
  align = "end",
  className,
  ...props
}: ComponentProps<"div"> & { align?: "start" | "end"; side?: "top" | "bottom" }) {
  return (
    <div
      data-slot="bubble-reactions"
      data-align={align}
      data-side={side}
      className={cn(bubbleReactionsVariants({ side, align }), className)}
      {...props}
    />
  );
}

export { BubbleGroup, Bubble, BubbleContent, BubbleReactions };
