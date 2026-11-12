import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { RiDraggable, RiFlag2Fill } from "@remixicon/react";
import { CheckMark } from "@zaped/ui/components/checkbox";
import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps, CSSProperties } from "react";

function TaskRow({
  className,
  done = false,
  scheduled = false,
  dragging = false,
  layout = "stacked",
  render,
  ...props
}: useRender.ComponentProps<"div"> & {
  done?: boolean;
  scheduled?: boolean;
  dragging?: boolean;
  layout?: "stacked" | "inline";
}) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "group/task-row relative flex gap-2.5 rounded-10 px-2 py-2.5 text-sm transition duration-200 ease-out hover:bg-muted data-dragging:opacity-35",
          layout === "inline" ? "items-center" : "items-start",
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "task-row",
      done,
      scheduled,
      dragging,
      layout,
    },
    stateAttributesMapping: {
      done: (v) => (v ? { "data-done": "" } : null),
      scheduled: (v) => (v ? { "data-scheduled": "" } : null),
      dragging: (v) => (v ? { "data-dragging": "" } : null),
      layout: (v) => ({ "data-layout": String(v) }),
    },
  });
}

function TaskRowGrip({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="task-row-grip"
      aria-hidden="true"
      className={cn(
        "absolute top-3 -left-0.5 text-disabled-foreground opacity-0 transition-opacity duration-200 ease-out group-hover/task-row:opacity-100 [&>svg]:size-3.5",
        className,
      )}
      {...props}
    >
      <RiDraggable />
    </span>
  );
}

function TaskRowCheck({
  className,
  color,
  ...props
}: Omit<CheckboxPrimitive.Root.Props, "style"> & { color?: string }) {
  return (
    <CheckboxPrimitive.Root
      data-slot="task-row-check"
      style={{ "--task-color": color ?? "var(--color-input-hover)" } as CSSProperties}
      className={cn(
        "relative flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full text-white inset-ring-[1.5px] inset-ring-(--task-color) outline-none transition duration-200 ease-out",
        "group-data-[layout=stacked]/task-row:mt-0.5 focus-visible:shadow-focus",
        "data-checked:bg-(--task-color) data-checked:inset-ring-0",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator keepMounted className="pointer-events-none flex">
        <CheckMark className="static translate-0" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

function TaskRowContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="task-row-content"
      className={cn(
        "min-w-0 flex-1 group-data-[layout=inline]/task-row:flex group-data-[layout=inline]/task-row:items-center group-data-[layout=inline]/task-row:gap-2",
        className,
      )}
      {...props}
    />
  );
}

function TaskRowTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="task-row-title"
      className={cn(
        "font-medium text-foreground decoration-disabled-foreground transition-colors duration-200 ease-out group-data-done/task-row:text-subtle-foreground group-data-done/task-row:line-through group-data-[layout=inline]/task-row:min-w-0 group-data-[layout=inline]/task-row:flex-1 group-data-[layout=inline]/task-row:truncate",
        className,
      )}
      {...props}
    />
  );
}

function TaskRowFlag({ className, ...props }: ComponentProps<typeof RiFlag2Fill>) {
  return (
    <RiFlag2Fill
      data-slot="task-row-flag"
      aria-label="Priority 1"
      className={cn("ml-1.5 inline size-3.5 align-[-2px] text-red-base", className)}
      {...props}
    />
  );
}

function TaskRowMeta({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="task-row-meta"
      className={cn(
        "mt-1 flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground transition-opacity duration-200 ease-out empty:hidden group-data-done/task-row:opacity-50 group-data-[layout=inline]/task-row:mt-0 group-data-[layout=inline]/task-row:shrink-0 group-data-[layout=inline]/task-row:flex-nowrap",
        className,
      )}
      {...props}
    />
  );
}

function TaskRowWhen({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="task-row-when"
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap group-data-scheduled/task-row:text-brand [&>svg]:size-3.5 [&>svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

function TaskRowActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="task-row-actions"
      className={cn(
        "-my-1 -mr-1 flex shrink-0 gap-0.5 opacity-0 transition-opacity duration-200 ease-out group-hover/task-row:opacity-100 focus-within:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

function TaskGroup({ className, ...props }: ComponentProps<"section">) {
  return <section data-slot="task-group" className={cn("flex flex-col", className)} {...props} />;
}

function TaskGroupHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="task-group-header"
      className={cn(
        "flex items-center gap-2 px-2 pt-3.5 pb-1.5 text-subtle-foreground [&>svg]:size-3.5",
        className,
      )}
      {...props}
    />
  );
}

function TaskGroupLabel({
  className,
  tone = "default",
  ...props
}: ComponentProps<"span"> & { tone?: "default" | "overdue" }) {
  return (
    <span
      data-slot="task-group-label"
      data-tone={tone}
      className={cn(
        "text-xs font-medium tracking-subheading text-subtle-foreground data-[tone=overdue]:text-red-base",
        className,
      )}
      {...props}
    />
  );
}

function TaskGroupCount({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="task-group-count"
      className={cn("text-xs text-subtle-foreground tabular-nums", className)}
      {...props}
    />
  );
}

export {
  TaskGroup,
  TaskGroupCount,
  TaskGroupHeader,
  TaskGroupLabel,
  TaskRow,
  TaskRowActions,
  TaskRowCheck,
  TaskRowContent,
  TaskRowFlag,
  TaskRowGrip,
  TaskRowMeta,
  TaskRowTitle,
  TaskRowWhen,
};
