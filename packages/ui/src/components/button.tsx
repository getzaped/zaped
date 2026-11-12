import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cn } from "@zaped/ui/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const kbd =
  "[&_kbd]:inline-flex [&_kbd]:h-5 [&_kbd]:items-center [&_kbd]:rounded [&_kbd]:px-1.5 [&_kbd]:font-sans [&_kbd]:text-xs [&_kbd]:font-medium [&_kbd]:bg-background [&_kbd]:text-muted-foreground [&_kbd]:inset-ring [&_kbd]:inset-ring-border";
const kbdOnFill =
  "[&_kbd]:h-[18px] [&_kbd]:px-1 [&_kbd]:bg-transparent [&_kbd]:text-current [&_kbd]:opacity-64 [&_kbd]:inset-ring-current";

const buttonVariants = cva(
  [
    "relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center text-sm font-medium whitespace-nowrap outline-none select-none",
    "inset-ring inset-ring-transparent transition duration-200 ease-out",
    "disabled:pointer-events-none disabled:bg-muted disabled:text-disabled-foreground disabled:shadow-none disabled:inset-ring-transparent",
    "[&_svg]:pointer-events-none [&_svg]:relative [&_svg]:z-10 [&_svg]:-mx-1 [&_svg]:size-5 [&_svg]:shrink-0",
    kbd,
  ],
  {
    variants: {
      variant: { default: kbdOnFill, secondary: "", outline: "", ghost: "", link: "" },
      color: { neutral: "", brand: "", destructive: "" },
      size: {
        xs: "h-7 gap-2.5 rounded-lg px-2",
        sm: "h-8 gap-2.5 rounded-lg px-2.5",
        default: "h-9 gap-3 rounded-lg px-3",
        lg: "h-10 gap-3 rounded-10 px-3.5",
        "icon-xs": "size-7 rounded-lg",
        "icon-sm": "size-8 rounded-lg",
        icon: "size-9 rounded-lg",
        "icon-lg": "size-10 rounded-10",
      },
      fancy: { true: "", false: "" },
    },
    compoundVariants: [
      {
        variant: "default",
        color: "neutral",
        className:
          "bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:shadow-focus",
      },
      {
        variant: "default",
        color: "brand",
        className: "bg-brand text-white hover:bg-blue-700 focus-visible:shadow-focus-brand",
      },
      {
        variant: "default",
        color: "destructive",
        className:
          "bg-destructive text-white hover:bg-red-700 focus-visible:shadow-focus-destructive",
      },

      {
        variant: "outline",
        color: "neutral",
        className:
          "bg-background text-muted-foreground hover:bg-muted hover:text-foreground hover:shadow-none hover:inset-ring-transparent focus-visible:text-foreground focus-visible:shadow-focus focus-visible:inset-ring-foreground",
      },
      {
        variant: "outline",
        color: "neutral",
        fancy: false,
        className: "shadow-xs inset-ring-border",
      },
      {
        variant: "outline",
        color: "brand",
        className:
          "bg-background text-brand inset-ring-brand hover:bg-brand-lighter hover:inset-ring-transparent focus-visible:shadow-focus-brand",
      },
      {
        variant: "outline",
        color: "destructive",
        className:
          "bg-background text-destructive inset-ring-destructive hover:bg-destructive-lighter hover:inset-ring-transparent focus-visible:shadow-focus-destructive",
      },

      {
        variant: "secondary",
        color: "neutral",
        className:
          "bg-muted text-muted-foreground hover:bg-background hover:text-foreground hover:shadow-xs hover:inset-ring-border focus-visible:bg-background focus-visible:text-foreground focus-visible:shadow-focus focus-visible:inset-ring-foreground",
      },
      {
        variant: "secondary",
        color: "brand",
        className:
          "bg-brand-lighter text-brand hover:bg-background hover:inset-ring-brand focus-visible:bg-background focus-visible:shadow-focus-brand focus-visible:inset-ring-brand",
      },
      {
        variant: "secondary",
        color: "destructive",
        className:
          "bg-destructive-lighter text-destructive hover:bg-background hover:inset-ring-destructive focus-visible:bg-background focus-visible:shadow-focus-destructive focus-visible:inset-ring-destructive",
      },

      {
        variant: "ghost",
        color: "neutral",
        className:
          "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:bg-background focus-visible:text-foreground focus-visible:shadow-focus focus-visible:inset-ring-foreground",
      },
      {
        variant: "ghost",
        color: "brand",
        className:
          "bg-transparent text-brand hover:bg-brand-lighter focus-visible:bg-background focus-visible:shadow-focus-brand focus-visible:inset-ring-brand",
      },
      {
        variant: "ghost",
        color: "destructive",
        className:
          "bg-transparent text-destructive hover:bg-destructive-lighter focus-visible:bg-background focus-visible:shadow-focus-destructive focus-visible:inset-ring-destructive",
      },

      {
        variant: "link",
        className:
          "h-auto! px-0! underline-offset-4 hover:underline focus-visible:underline disabled:bg-transparent",
      },
      {
        variant: "link",
        color: "neutral",
        className: "text-muted-foreground hover:text-foreground focus-visible:text-foreground",
      },
      { variant: "link", color: "brand", className: "text-brand" },
      { variant: "link", color: "destructive", className: "text-destructive" },

      {
        fancy: true,
        variant: "default",
        className: [
          "before:pointer-events-none before:absolute before:inset-0 before:z-10 before:rounded-[inherit] before:bg-linear-to-b before:from-white/12 before:to-transparent before:p-px",
          "before:[mask-clip:content-box,border-box] before:[mask-composite:exclude] before:[mask-image:linear-gradient(#fff_0_0),linear-gradient(#fff_0_0)]",
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-linear-to-b after:from-white after:to-transparent after:opacity-16 after:transition after:duration-200 hover:after:opacity-24",
          "disabled:bg-none disabled:before:hidden disabled:after:hidden",
        ],
      },
      {
        fancy: true,
        variant: "default",
        color: "neutral",
        className: "shadow-fancy hover:bg-primary",
      },
      {
        fancy: true,
        variant: "default",
        color: "brand",
        className: "shadow-fancy-brand hover:bg-brand",
      },
      {
        fancy: true,
        variant: "default",
        color: "destructive",
        className: "shadow-fancy-destructive hover:bg-destructive",
      },
      {
        fancy: true,
        variant: "outline",
        color: "neutral",
        className: "shadow-fancy-basic inset-ring-transparent hover:shadow-none",
      },
    ],
    defaultVariants: { variant: "default", color: "neutral", size: "default", fancy: false },
  },
);

type ButtonProps = Omit<ButtonPrimitive.Props, "color"> & VariantProps<typeof buttonVariants>;

function Button({ className, variant, color, size, fancy, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, color, size, fancy }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants, type ButtonProps };
