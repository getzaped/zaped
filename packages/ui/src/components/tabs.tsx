import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cn } from "@zaped/ui/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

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
  "group/tabs-list relative isolate w-fit group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col",
  {
    variants: {
      variant: {
        default:
          "inline-grid auto-cols-fr grid-flow-col gap-1 rounded-10 bg-muted p-1 group-data-vertical/tabs:grid-flow-row",
        line: "inline-flex h-12 items-center gap-6 border-y border-border group-data-vertical/tabs:h-fit group-data-vertical/tabs:items-stretch group-data-vertical/tabs:gap-1 group-data-vertical/tabs:border-y-0 group-data-vertical/tabs:border-r",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const tabsIndicatorVariants = cva(
  "absolute top-0 left-0 w-(--active-tab-width) translate-x-(--active-tab-left) transition-[translate,width,height] duration-300 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default:
          "-z-10 h-(--active-tab-height) translate-y-(--active-tab-top) rounded-md bg-background shadow-toggle",
        line: "top-auto -bottom-px h-0.5 bg-brand group-data-vertical/tabs:top-0 group-data-vertical/tabs:right-[-1px] group-data-vertical/tabs:bottom-auto group-data-vertical/tabs:left-auto group-data-vertical/tabs:h-(--active-tab-height) group-data-vertical/tabs:w-0.5 group-data-vertical/tabs:translate-x-0 group-data-vertical/tabs:translate-y-(--active-tab-top)",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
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
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex cursor-pointer items-center justify-center gap-1.5 text-sm font-medium whitespace-nowrap outline-none transition duration-200 ease-out focus-visible:shadow-focus disabled:pointer-events-none disabled:text-disabled-foreground aria-disabled:pointer-events-none aria-disabled:text-disabled-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
        "group-data-[variant=default]/tabs-list:h-7 group-data-[variant=default]/tabs-list:rounded-md group-data-[variant=default]/tabs-list:px-1 group-data-[variant=default]/tabs-list:text-subtle-foreground group-data-[variant=default]/tabs-list:hover:text-muted-foreground group-data-[variant=default]/tabs-list:data-active:text-foreground group-data-[variant=default]/tabs-list:[&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:h-12 group-data-[variant=line]/tabs-list:rounded-md group-data-[variant=line]/tabs-list:py-3.5 group-data-[variant=line]/tabs-list:text-muted-foreground group-data-[variant=line]/tabs-list:hover:text-foreground group-data-[variant=line]/tabs-list:data-active:text-foreground group-data-[variant=line]/tabs-list:data-active:[&_svg]:text-brand group-data-[variant=line]/tabs-list:[&_svg:not([class*='size-'])]:size-5 group-data-vertical/tabs:group-data-[variant=line]/tabs-list:h-9 group-data-vertical/tabs:group-data-[variant=line]/tabs-list:justify-start group-data-vertical/tabs:group-data-[variant=line]/tabs-list:py-0 group-data-vertical/tabs:group-data-[variant=line]/tabs-list:pr-4",
        className,
      )}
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

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
