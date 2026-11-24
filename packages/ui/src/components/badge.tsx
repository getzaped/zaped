import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@zaped/ui/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

const tones = {
  gray: {
    default: "bg-gray-base text-white",
    secondary: "bg-gray-lighter text-gray-base",
    outline: "text-gray-base",
  },
  blue: {
    default: "bg-blue-base text-white",
    secondary: "bg-blue-lighter text-blue-base",
    outline: "text-blue-base",
  },
  orange: {
    default: "bg-orange-base text-white",
    secondary: "bg-orange-lighter text-orange-base",
    outline: "text-orange-base",
  },
  red: {
    default: "bg-red-base text-white",
    secondary: "bg-red-lighter text-red-base",
    outline: "text-red-base",
  },
  green: {
    default: "bg-green-base text-white",
    secondary: "bg-green-lighter text-green-base",
    outline: "text-green-base",
  },
  yellow: {
    default: "bg-yellow-base text-white",
    secondary: "bg-yellow-lighter text-yellow-base",
    outline: "text-yellow-base",
  },
  purple: {
    default: "bg-purple-base text-white",
    secondary: "bg-purple-lighter text-purple-base",
    outline: "text-purple-base",
  },
  sky: {
    default: "bg-sky-base text-white",
    secondary: "bg-sky-lighter text-sky-base",
    outline: "text-sky-base",
  },
  pink: {
    default: "bg-pink-base text-white",
    secondary: "bg-pink-lighter text-pink-base",
    outline: "text-pink-base",
  },
  teal: {
    default: "bg-teal-base text-white",
    secondary: "bg-teal-lighter text-teal-base",
    outline: "text-teal-base",
  },
} as const;

type BadgeColor = keyof typeof tones;
type BadgeVariant = keyof (typeof tones)[BadgeColor];

const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap outline-none transition duration-200 ease-out focus-visible:shadow-focus [&>svg]:pointer-events-none [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "",
        secondary: "",
        outline: "inset-ring inset-ring-current",
      },
      size: {
        sm: "h-4 gap-1.5 px-2 text-2xs uppercase has-data-icon:gap-0.5 has-data-[icon=inline-start]:pl-1 has-data-[icon=inline-end]:pr-1 has-data-[slot=badge-dot]:pl-1.5 [&>svg]:size-3",
        default:
          "h-5 gap-1.5 px-2 text-xs has-data-icon:gap-0.5 has-data-[icon=inline-start]:pl-1 has-data-[icon=inline-end]:pr-1 [&>svg]:size-4",
      },
      square: { true: "", false: "" },
    },
    compoundVariants: [
      { square: true, size: "sm", className: "min-w-4 px-1" },
      { square: true, size: "default", className: "min-w-5 px-1" },
    ],
    defaultVariants: {
      variant: "default",
      size: "sm",
      square: false,
    },
  },
);

type BadgeProps = Omit<useRender.ComponentProps<"span">, "color"> &
  VariantProps<typeof badgeVariants> & {
    color?: BadgeColor;
    disabled?: boolean;
  };

function Badge({
  className,
  variant = "default",
  color = "gray",
  size = "sm",
  square = false,
  disabled = false,
  render,
  ...props
}: BadgeProps) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(
          badgeVariants({ variant, size, square }),
          disabled
            ? "pointer-events-none bg-transparent text-disabled-foreground inset-ring inset-ring-border"
            : tones[color][variant as BadgeVariant],
          className,
        ),
        "aria-disabled": disabled || undefined,
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

function BadgeDot({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="badge-dot"
      aria-hidden="true"
      className={cn("size-1 shrink-0 rounded-full bg-current", className)}
      {...props}
    />
  );
}

export { Badge, BadgeDot, badgeVariants };
