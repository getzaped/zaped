import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { cn } from "@zaped/ui/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const toggleVariants = cva(
  "group/toggle relative inline-flex cursor-pointer items-center justify-center font-medium whitespace-nowrap text-muted-foreground outline-none transition duration-200 ease-out hover:bg-muted hover:text-foreground focus:bg-muted aria-pressed:bg-accent aria-pressed:text-foreground data-pressed:bg-accent data-pressed:text-foreground disabled:pointer-events-none disabled:text-disabled-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-background inset-ring inset-ring-border disabled:bg-muted",
        tile: "",
      },
      size: {
        sm: "h-6 gap-3 rounded-md px-3 text-xs has-data-icon:gap-1 has-data-[icon=inline-start]:pl-1 has-data-[icon=inline-end]:pr-1 [&_svg:not([class*='size-'])]:size-4",
        default:
          "h-8 gap-3.5 rounded-lg px-3.5 text-sm has-data-icon:gap-1.5 has-data-[icon=inline-start]:pl-1.5 has-data-[icon=inline-end]:pr-1.5 [&_svg:not([class*='size-'])]:size-5",
        lg: "h-9 gap-4 rounded-lg px-4 text-sm has-data-icon:gap-2 has-data-[icon=inline-start]:pl-2 has-data-[icon=inline-end]:pr-2 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    compoundVariants: [
      {
        variant: "tile",
        className:
          "h-auto w-21 flex-col gap-1 rounded-float-inset-4 bg-transparent px-1 pt-2 pb-1.5 text-xs inset-ring inset-ring-transparent focus:bg-transparent focus-visible:bg-muted hover:bg-muted hover:text-foreground data-pressed:bg-accent data-pressed:inset-ring-border [&_svg]:mx-0 [&_svg:not([class*='size-'])]:size-5",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Toggle, toggleVariants };
