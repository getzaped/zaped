import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar";
import { cn } from "@zaped/ui/lib/utils";

function Toolbar({ className, ...props }: ToolbarPrimitive.Root.Props) {
  return (
    <ToolbarPrimitive.Root
      data-slot="toolbar"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-float bg-[color:color-mix(in_srgb,var(--background)_88%,transparent)] p-1 shadow-md inset-ring inset-ring-border backdrop-blur-lg",
        className,
      )}
      {...props}
    />
  );
}

function ToolbarButton({
  className,
  tone = "default",
  ...props
}: ToolbarPrimitive.Button.Props & { tone?: "default" | "ai" }) {
  return (
    <ToolbarPrimitive.Button
      data-slot="toolbar-button"
      data-tone={tone}
      className={cn(
        "grid size-9 cursor-pointer place-items-center rounded-float-inset-4 text-muted-foreground outline-none transition duration-200 ease-out [&>svg]:size-4.5",
        "hover:bg-accent hover:text-foreground focus-visible:shadow-focus data-popup-open:bg-muted data-popup-open:text-foreground",
        "data-[tone=ai]:[&>svg]:text-purple-base",
        className,
      )}
      {...props}
    />
  );
}

function ToolbarSeparator({ className, ...props }: ToolbarPrimitive.Separator.Props) {
  return (
    <ToolbarPrimitive.Separator
      data-slot="toolbar-separator"
      className={cn("mx-0.5 h-5 w-px shrink-0 bg-border", className)}
      {...props}
    />
  );
}

export { Toolbar, ToolbarButton, ToolbarSeparator };
