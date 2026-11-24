import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

function Input({ className, type, ...props }: ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-md bg-background px-2.5 text-sm text-foreground shadow-xs inset-ring inset-ring-border outline-none transition duration-200 ease-out",
        "placeholder:text-subtle-foreground placeholder:transition placeholder:duration-200 placeholder:ease-out hover:placeholder:text-muted-foreground focus:placeholder:text-muted-foreground",
        "hover:not-focus:bg-muted hover:not-focus:shadow-none not-aria-invalid:hover:not-focus:inset-ring-transparent",
        "not-aria-invalid:focus:shadow-focus not-aria-invalid:focus:inset-ring-foreground",
        "enabled:aria-invalid:inset-ring-destructive aria-invalid:focus:shadow-focus-destructive",
        "disabled:pointer-events-none disabled:bg-muted disabled:text-disabled-foreground disabled:shadow-none disabled:inset-ring-transparent disabled:placeholder:text-disabled-foreground",
        "file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
