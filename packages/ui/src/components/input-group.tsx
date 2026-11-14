import { Input as InputPrimitive } from "@base-ui/react/input";
import { Button } from "@zaped/ui/components/button";
import { cn } from "@zaped/ui/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

function InputGroup({
  className,
  size = "default",
  ...props
}: ComponentProps<"div"> & { size?: "sm" | "default" }) {
  return (
    <div
      data-slot="input-group"
      data-size={size}
      role="group"
      className={cn(
        "group/input-group relative flex h-9 w-full min-w-0 items-center rounded-lg bg-background data-[size=sm]:h-8 data-[size=sm]:rounded-md text-sm shadow-xs inset-ring inset-ring-border outline-none transition duration-200 ease-out",
        "hover:not-control-focus:bg-muted hover:not-control-focus:shadow-none not-control-invalid:hover:not-control-focus:inset-ring-transparent",
        "not-control-invalid:control-focus:shadow-focus not-control-invalid:control-focus:inset-ring-foreground",
        "control-invalid:inset-ring-destructive control-invalid:control-focus:shadow-focus-destructive",
        "control-disabled:pointer-events-none control-disabled:bg-muted control-disabled:shadow-none control-disabled:inset-ring-transparent",
        "has-[>textarea]:h-auto has-[>textarea]:rounded-xl has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col",
        "has-[>[data-align=block-end]]:[&>input]:pt-2.5 has-[>[data-align=block-start]]:[&>input]:pb-2.5 has-[>[data-align=inline-end]]:[&>input]:pr-2 has-[>[data-align=inline-start]]:[&>input]:pl-2",
        className,
      )}
      {...props}
    />
  );
}

const inputGroupAddonVariants = cva(
  "flex h-auto cursor-text items-center justify-center gap-2 text-sm text-subtle-foreground transition duration-200 ease-out select-none group-control-focus/input-group:text-muted-foreground group-control-filled/input-group:text-muted-foreground group-hover/input-group:text-muted-foreground group-control-disabled/input-group:[&>svg]:text-disabled-foreground [&>svg:not([class*='size-'])]:size-5",
  {
    variants: {
      align: {
        "inline-start": "order-first pl-2.5 has-[>button]:-ml-1 has-[>kbd]:-ml-0.5",
        "inline-end": "order-last pr-2.5 has-[>button]:-mr-1 has-[>kbd]:-mr-0.5",
        "block-start": "order-first w-full justify-start px-3 pt-2.5 [.border-b]:pb-2.5",
        "block-end": "order-last w-full justify-start px-3 pb-2.5 [.border-t]:pt-2.5",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  },
);

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) {
          return;
        }
        e.currentTarget.parentElement
          ?.querySelector<HTMLElement>("[data-slot=input-group-control]")
          ?.focus();
      }}
      {...props}
    />
  );
}

const inputGroupButtonVariants = cva("flex items-center gap-2 text-sm shadow-none", {
  variants: {
    size: {
      xs: "h-6 gap-1 rounded-md px-1.5 [&>svg:not([class*='size-'])]:size-4",
      sm: "h-7 gap-1 rounded-md px-2",
      "icon-xs": "size-6 rounded-md p-0 [&>svg:not([class*='size-'])]:size-4",
      "icon-sm": "size-7 rounded-md p-0",
    },
  },
  defaultVariants: {
    size: "xs",
  },
});

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<ComponentProps<typeof Button>, "size" | "type"> &
  VariantProps<typeof inputGroupButtonVariants> & {
    type?: "button" | "submit" | "reset";
  }) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  );
}

function InputGroupText({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-text"
      className={cn(
        "flex items-center gap-2 text-sm text-subtle-foreground transition duration-200 ease-out group-control-focus/input-group:text-muted-foreground group-control-filled/input-group:text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-5",
        className,
      )}
      {...props}
    />
  );
}

const control =
  "min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-subtle-foreground placeholder:transition placeholder:duration-200 placeholder:ease-out group-hover/input-group:placeholder:text-muted-foreground focus:placeholder:text-muted-foreground disabled:text-disabled-foreground disabled:placeholder:text-disabled-foreground";

function InputGroupInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <InputPrimitive
      data-slot="input-group-control"
      className={cn(control, "h-full px-2.5", className)}
      {...props}
    />
  );
}

function InputGroupTextarea({
  className,
  resizable = false,
  ...props
}: ComponentProps<"textarea"> & { resizable?: boolean }) {
  return (
    <textarea
      data-slot="input-group-control"
      className={cn(
        control,
        "field-sizing-content min-h-28 w-full px-3 py-2.5",
        resizable ? "resize-handle" : "resize-none",
        className,
      )}
      {...props}
    />
  );
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
};
