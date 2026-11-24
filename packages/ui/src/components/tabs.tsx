import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cn } from "@zaped/ui/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { RiArrowRightSLine } from "@remixicon/react";
import { useEffect, useRef, type ComponentProps } from "react";

function Tabs({ className, orientation = "horizontal", ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn("group/tabs flex gap-2 data-horizontal:flex-col", className)}
      {...props}
    />
  );
}

const tabsListVariants = cva(
  "group/tabs-list relative isolate group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col",
  {
    variants: {
      variant: {
        default:
          "grid w-full auto-cols-fr grid-flow-col gap-1 rounded-10 bg-muted p-1 group-data-vertical/tabs:w-fit group-data-vertical/tabs:grid-flow-row",
        pill: "flex w-max min-w-full items-center gap-1",
        line: "flex h-12 w-max min-w-full items-center gap-6 border-y border-border whitespace-nowrap group-data-vertical/tabs:h-fit group-data-vertical/tabs:w-full group-data-vertical/tabs:min-w-0 group-data-vertical/tabs:items-stretch group-data-vertical/tabs:gap-2 group-data-vertical/tabs:border-y-0",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const tabsIndicatorVariants = cva(
  "absolute top-0 left-0 w-(--active-tab-width) translate-x-(--active-tab-left) duration-300 ease-out starting:opacity-0 motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default:
          "-z-10 h-(--active-tab-height) translate-y-(--active-tab-top) rounded-md bg-raised shadow-toggle transition-[translate,opacity]",
        pill: "hidden",
        line: "top-auto -bottom-px h-0.5 bg-brand transition-[translate,width,opacity] group-data-vertical/tabs:hidden",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function useCenterActiveTab<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    const center = () => {
      const active = list.querySelector<HTMLElement>("[data-slot=tabs-trigger][data-active]");
      active?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    };
    const observer = new MutationObserver(center);
    observer.observe(list, { subtree: true, attributeFilter: ["data-active"] });
    return () => observer.disconnect();
  }, []);

  return ref;
}

function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  const scrollRef = useCenterActiveTab<HTMLDivElement>();
  const list = (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        data-slot="tabs-indicator"
        className={tabsIndicatorVariants({ variant })}
      />
    </TabsPrimitive.List>
  );

  if (variant === "default") return list;

  return (
    <div
      ref={scrollRef}
      data-slot="tabs-list-scroll"
      className="w-full overflow-x-auto [scrollbar-width:none] group-data-vertical/tabs:contents [&::-webkit-scrollbar]:hidden"
    >
      {list}
    </div>
  );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex cursor-pointer items-center justify-center gap-1.5 text-sm font-medium whitespace-nowrap outline-none transition duration-300 ease-out focus-visible:shadow-focus disabled:pointer-events-none disabled:text-disabled-foreground aria-disabled:pointer-events-none aria-disabled:text-disabled-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:transition [&_svg]:duration-300 [&_svg]:ease-out",
        "group-data-[variant=default]/tabs-list:h-7 group-data-[variant=default]/tabs-list:rounded-md group-data-[variant=default]/tabs-list:px-1 group-data-[variant=default]/tabs-list:text-subtle-foreground group-data-[variant=default]/tabs-list:hover:text-muted-foreground group-data-[variant=default]/tabs-list:data-active:text-foreground group-data-[variant=default]/tabs-list:[&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=pill]/tabs-list:h-7 group-data-[variant=pill]/tabs-list:gap-1.5 group-data-[variant=pill]/tabs-list:rounded-full group-data-[variant=pill]/tabs-list:px-2.5 group-data-[variant=pill]/tabs-list:text-[13px] group-data-[variant=pill]/tabs-list:text-muted-foreground group-data-[variant=pill]/tabs-list:hover:bg-muted group-data-[variant=pill]/tabs-list:hover:text-foreground group-data-[variant=pill]/tabs-list:data-active:bg-muted group-data-[variant=pill]/tabs-list:data-active:text-foreground group-data-[variant=pill]/tabs-list:data-active:inset-ring group-data-[variant=pill]/tabs-list:data-active:inset-ring-border group-data-[variant=pill]/tabs-list:[&>svg]:size-3.75",
        "group-data-[variant=line]/tabs-list:h-12 group-data-[variant=line]/tabs-list:rounded-md group-data-[variant=line]/tabs-list:py-3.5 group-data-[variant=line]/tabs-list:text-muted-foreground group-data-[variant=line]/tabs-list:data-active:text-foreground group-data-[variant=line]/tabs-list:data-active:[&>svg]:text-brand group-data-[variant=line]/tabs-list:[&>svg]:size-5",
        "group-data-vertical/tabs:group-data-[variant=line]/tabs-list:h-auto group-data-vertical/tabs:group-data-[variant=line]/tabs-list:w-full group-data-vertical/tabs:group-data-[variant=line]/tabs-list:justify-start group-data-vertical/tabs:group-data-[variant=line]/tabs-list:rounded-lg group-data-vertical/tabs:group-data-[variant=line]/tabs-list:p-2 group-data-vertical/tabs:group-data-[variant=line]/tabs-list:text-left group-data-vertical/tabs:group-data-[variant=line]/tabs-list:hover:bg-muted group-data-vertical/tabs:group-data-[variant=line]/tabs-list:data-active:bg-muted",
        className,
      )}
      {...props}
    />
  );
}

function TabsTriggerArrow({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="tabs-trigger-arrow"
      aria-hidden="true"
      className={cn(
        "ml-auto flex size-5 shrink-0 scale-75 items-center justify-center rounded-full bg-background text-muted-foreground opacity-0 shadow-xs transition duration-200 ease-out in-data-active:scale-100 in-data-active:opacity-100 [&>svg]:size-[18px]",
        className,
      )}
      {...props}
    >
      <RiArrowRightSLine />
    </span>
  );
}

function TabsCount({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="tabs-count"
      className={cn("text-subtle-foreground tabular-nums", className)}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsTriggerArrow, TabsCount, TabsContent, tabsListVariants };
