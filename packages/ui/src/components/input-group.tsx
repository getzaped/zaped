import { Button } from "@zaped/ui/components/button";
import { Input } from "@zaped/ui/components/input";
import { Textarea } from "@zaped/ui/components/textarea";
import { cn } from "@zaped/ui/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

function InputGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        "group/input-group relative flex h-9 w-full min-w-0 items-center rounded-lg bg-background text-sm shadow-xs inset-ring inset-ring-border outline-none transition duration-200 ease-out",
        "hover:not-focus-within:bg-muted hover:not-focus-within:shadow-none not-has-aria-invalid:hover:not-focus-within:inset-ring-transparent",
        "not-has-aria-invalid:focus-within:shadow-focus not-has-aria-invalid:focus-within:inset-ring-foreground",
        "has-aria-invalid:inset-ring-destructive has-aria-invalid:focus-within:shadow-focus-destructive",
        "has-disabled:pointer-events-none has-disabled:bg-muted has-disabled:shadow-none has-disabled:inset-ring-transparent",
        "has-[>textarea]:h-auto has-[>textarea]:rounded-xl has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col",
        "has-[>[data-align=block-end]]:[&>input]:pt-2.5 has-[>[data-align=block-start]]:[&>input]:pb-2.5 has-[>[data-align=inline-end]]:[&>input]:pr-2 has-[>[data-align=inline-start]]:[&>input]:pl-2",
        className,
      )}
      {...props}
    />
  );
}

const inputGroupAddonVariants = cva(
  "flex h-auto cursor-text items-center justify-center gap-2 text-sm text-subtle-foreground transition-colors select-none group-focus-within/input-group:text-muted-foreground group-has-[input:not(:placeholder-shown)]/input-group:text-muted-foreground group-has-disabled/input-group:text-disabled-foreground [&>svg:not([class*='size-'])]:size-5",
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
        e.currentTarget.parentElement?.querySelector("input")?.focus();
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
      className={cn(
        "flex items-center gap-2 text-sm text-subtle-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-5",
        className,
      )}
      {...props}
    />
  );
}

const bare =
  "flex-1 rounded-none bg-transparent! shadow-none! inset-ring-0! focus:shadow-none! disabled:bg-transparent!";

function InputGroupInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <Input data-slot="input-group-control" className={cn(bare, "h-full", className)} {...props} />
  );
}

function InputGroupTextarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <Textarea
      data-slot="input-group-control"
      className={cn(bare, "py-2.5", className)}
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
