import { cn } from "@zaped/ui/lib/utils";
import * as ResizablePrimitive from "react-resizable-panels";

function ResizablePanelGroup({ className, ...props }: ResizablePrimitive.GroupProps) {
  return (
    <ResizablePrimitive.Group
      data-slot="resizable-panel-group"
      className={cn("flex size-full aria-[orientation=vertical]:flex-col", className)}
      {...props}
    />
  );
}

function ResizablePanel({ ...props }: ResizablePrimitive.PanelProps) {
  return <ResizablePrimitive.Panel data-slot="resizable-panel" {...props} />;
}

const variants = {
  line: "w-px bg-border aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full",
  grip: "w-px bg-border aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full",
  bar: "w-7 bg-background border-l aria-[orientation=horizontal]:h-7 aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:border-t aria-[orientation=horizontal]:border-l-0",
} as const;

function ResizableHandle({
  variant = "line",
  className,
  ...props
}: ResizablePrimitive.SeparatorProps & { variant?: keyof typeof variants }) {
  return (
    <ResizablePrimitive.Separator
      data-slot="resizable-handle"
      data-variant={variant}
      className={cn(
        "group/handle relative flex shrink-0 cursor-col-resize items-center justify-center outline-none focus-visible:shadow-focus aria-[orientation=horizontal]:cursor-row-resize",
        "after:absolute after:inset-y-0 after:left-1/2 after:w-2 after:-translate-x-1/2 aria-[orientation=horizontal]:after:inset-x-0 aria-[orientation=horizontal]:after:top-1/2 aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-2 aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0 aria-[orientation=horizontal]:after:-translate-y-1/2",
        variants[variant],
        className,
      )}
      {...props}
    >
      {variant !== "line" && (
        <span
          data-slot="resizable-grip"
          className="z-10 h-9 w-[5px] shrink-0 rounded-full bg-input transition-colors duration-200 ease-out group-aria-[orientation=horizontal]/handle:h-[5px] group-aria-[orientation=horizontal]/handle:w-9 group-data-[separator=active]/handle:bg-input-hover group-data-[separator=hover]/handle:bg-input-hover"
        />
      )}
    </ResizablePrimitive.Separator>
  );
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup };
